import type { BattlePet, DamageResult } from '../types/battle'
import type { Skill } from '../types/skill'
import type { Buff } from '../types/battle'
import { calcDamageFromBattle } from './damage'

/**
 * 伤害反推：根据实测伤害值，反推对方可能的配置
 *
 * 反推维度：
 * 1. 对方防御种族值（通过伤害公式反解）
 * 2. 对方防御面板值区间
 * 3. 可能的个体值/性格组合
 *
 * @param myPet 我方精灵（已知）
 * @param enemyPet 敌方精灵（部分已知）
 * @param skill 使用的技能
 * @param actualDamage 实测伤害值
 * @param options 可选上下文
 * @returns 反推结果
 */
export function reverseCalcDamage(
  myPet: BattlePet,
  enemyPet: BattlePet,
  skill: Skill,
  actualDamage: number,
  options?: {
    myBuffs?: { type: string; stages: number }[]
    enemyBuffs?: { type: string; stages: number }[]
    typeChart?: Record<string, Record<string, Record<string, string[]>>>
  }
): {
  success: boolean
  enemyDefenseStat: number
  possibleIvs: { physicalDefense?: number[]; magicDefense?: number[] }
  possibleNatures: string[]
  reasoning: string
} {
  const isPhysical = skill.category === '物攻'
  const attackStat = isPhysical ? myPet.computedStats.physicalAttack : myPet.computedStats.magicAttack

  // 获取攻方 buff 倍率
  const atkBuff = options?.myBuffs?.find(b =>
    isPhysical ? b.type.includes('physicalAttack') : b.type.includes('magicAttack')
  )
  // 获取守方 buff 倍率（用于反推时扣除已知 buff）
  const defBuff = options?.enemyBuffs?.find(b =>
    isPhysical ? b.type.includes('physicalDefense') : b.type.includes('magicDefense')
  )

  // 已知对方防御 buff 带来的影响（反推时先减去）
  const defStageMult = defBuff ? 1 / (1 + Math.max(0, defBuff.stages) * 0.1) : 1.0

  // 等级系数
  const levelCoeff = (myPet.level * 45 / 100 + 10) / 41

  // 本系倍率
  const stabMultiplier = myPet.attributes[0] === skill.attribute ? 1.25 : 1.0

  // 属性克制倍率（需外部传入 typeChart）
  let typeMultiplier = 1.0
  if (options?.typeChart) {
    typeMultiplier = enemyPet.attributes.reduce((mult, defType) => {
      const defense = options.typeChart![defType]
      if (!defense) return mult
      const superEff = Array.isArray(defense['2.0']) && defense['2.0'].includes(skill.attribute) ? 2 : 1
      const notEff = Array.isArray(defense['0.5']) && defense['0.5'].includes(skill.attribute) ? 0.5 : 1
      return mult * superEff * notEff
    }, 1)
  }

  // 显示威力
  const displayPower = Math.round(skill.power * stabMultiplier * typeMultiplier)

  // 反解防御面板值
  // 伤害公式：actualDamage = floor(round(attack × displayPower × levelCoeff) / defense) × 1（无连击）
  // 近似：defense ≈ round(attack × displayPower × levelCoeff) / actualDamage
  const numerator = Math.round(attackStat * displayPower * levelCoeff * defStageMult)
  const estimatedDefense = numerator / actualDamage

  // 可能的个体值范围反推
  // 面板公式：defense = round((round(1.1 × (种族值 + 3×iv)) + 10) × 性格修正) + 50
  // 性格修正未知，枚举常见性格
  const possibleNatures = ['hardy', 'bold', 'modest', 'calm', 'timid', 'adamant'] // 可能影响防御的性格
  const baseDefStat = enemyPet.baseStats[isPhysical ? 'physicalDefense' : 'magicDefense']

  // 枚举 IV（0-31）反推哪个 IV 最接近 estimatedDefense
  const ivCandidates: number[] = []
  // 性格修正倍率枚举
  const natureMults = [0.9, 1.0, 1.1]

  for (const iv of Array.from({ length: 32 }, (_, i) => i)) {
    for (const nm of natureMults) {
      const computed = Math.round((Math.round(1.1 * (baseDefStat + 3 * iv)) + 10) * nm) + 50
      if (Math.abs(computed - estimatedDefense) <= 5) {
        if (!ivCandidates.includes(iv)) ivCandidates.push(iv)
        break // 找到一个匹配的倍率就够
      }
    }
  }

  const reasoning = [
    `我方${isPhysical ? '物攻' : '魔攻'}面板：${attackStat}`,
    `技能威力：${skill.power}，显示威力：${displayPower}（本系×${stabMultiplier}，克制×${typeMultiplier}）`,
    `等级系数：${levelCoeff.toFixed(4)}`,
    `分子（attack × displayPower × 等级系数）≈ ${numerator}`,
    `推测对方${isPhysical ? '物防' : '魔防'}面板值 ≈ ${estimatedDefense.toFixed(1)}`,
    `对方${isPhysical ? '物防' : '魔防'}种族值：${baseDefStat}`,
    ivCandidates.length > 0
      ? `可能的个体值（${isPhysical ? '物防' : '魔防'}）：${ivCandidates.join(', ')}`
      : '无法精确反推个体值，可能对方有防御强化或减伤buff',
  ].join('\n')

  return {
    success: ivCandidates.length > 0,
    enemyDefenseStat: Math.round(estimatedDefense),
    possibleIvs: isPhysical
      ? { physicalDefense: ivCandidates }
      : { magicDefense: ivCandidates },
    possibleNatures,
    reasoning,
  }
}

/**
 * 反推对方速度（用于推测对方速度个体/性格）
 */
export function reverseCalcSpeed(
  mySpeed: number,
  enemyPet: BattlePet,
  whoIsFaster: 'enemy' | 'me' | 'unknown',
): {
  possibleIvs: number[]
  possibleNatures: string[]
  reasoning: string
} {
  const baseSpeed = enemyPet.baseStats.speed
  const possibleIvs: number[] = []
  const possibleNatures = ['hardy', 'timid', 'hasty', 'jolly', 'naive']

  if (whoIsFaster === 'enemy') {
    // 对方更快 → 对方速度 > 我方速度
    for (let iv = 0; iv <= 31; iv++) {
      for (const nm of [0.9, 1.0, 1.1]) {
        const computed = Math.round((Math.round(1.1 * (baseSpeed + 3 * iv)) + 10) * nm) + 50
        if (computed > mySpeed) {
          possibleIvs.push(iv)
          break
        }
      }
    }
  } else if (whoIsFaster === 'me') {
    for (let iv = 0; iv <= 31; iv++) {
      for (const nm of [0.9, 1.0, 1.1]) {
        const computed = Math.round((Math.round(1.1 * (baseSpeed + 3 * iv)) + 10) * nm) + 50
        if (computed < mySpeed) {
          possibleIvs.push(iv)
          break
        }
      }
    }
  }

  return {
    possibleIvs: [...new Set(possibleIvs)],
    possibleNatures,
    reasoning: `我方速度：${mySpeed}，对方速度种族值：${baseSpeed}，推测速度区间...`,
  }
}
