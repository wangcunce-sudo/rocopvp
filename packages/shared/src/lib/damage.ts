import type { DamageResult, BattlePet, Buff } from '../types/battle'
import type { Skill } from '../types/skill'
import type { AttributeKey } from '../types/attribute'
import { calcAllStats } from './stat'
import { getTypeMultiplier } from './typeEffect'

/**
 * 伤害计算（已验证，rocopvp 示例匹配）
 *
 * 完整公式:
 *   显示威力 = round(有效威力 × 本系 × 克制 × 攻防等级)
 *   伤害 = floor(round(攻击 × 显示威力 × 等级系数) / 防御)
 *
 * 等级系数 = (等级 × 45/100 + 10) / 41
 * 满级 60: (27 + 10) / 41 = 37/41
 *
 * @param params 伤害计算参数
 */
export function calcDamage(params: {
  // 攻击方
  attackStat: number              // 攻击面板值（物攻/魔攻，取决于技能类别）
  attackerAttribute: AttributeKey  // 攻击方精灵属性（用于本系判定）
  // 防御方
  defenseStat: number             // 防御面板值
  defenderAttributes: AttributeKey[] // 防御方精灵属性（用于克制判定）
  // 技能
  skillAttribute: AttributeKey    // 技能属性
  skillPower: number              // 技能威力
  skillCategory: string           // 技能类别 ('物攻'/'魔攻')
  // 环境
  level?: number                  // 等级（默认 60）
  comboCount?: number             // 连击次数（默认 1）
  damageReduction?: number        // 减伤系数（默认 1）
  statStageMultiplier?: number    // 攻防等级倍率（默认 1）
  typeChart?: Record<string, Record<string, Record<string, string[]>>>
  attackerName?: string
  defenderName?: string
  skillName?: string
}): DamageResult {
  const {
    attackStat, attackerAttribute,
    defenseStat, defenderAttributes,
    skillAttribute, skillPower, skillCategory,
    level = 60,
    comboCount = 1,
    damageReduction = 1,
    statStageMultiplier = 1,
    attackerName = '攻击方',
    defenderName = '防御方',
    skillName = '技能',
  } = params

  // 1. 等级系数
  const levelCoeff = (level * 45 / 100 + 10) / 41

  // 2. 本系加成
  const stabMultiplier = attackerAttribute === skillAttribute ? 1.25 : 1.0

  // 3. 属性克制倍率
  let typeMultiplier = 1.0
  if (params.typeChart) {
    typeMultiplier = defenderAttributes.reduce((mult, defType) => {
      const defense = params.typeChart![defType]
      if (!defense) return mult
      const superEff = Array.isArray(defense['2.0']) && defense['2.0'].includes(skillAttribute) ? 2 : 1
      const notEff = Array.isArray(defense['0.5']) && defense['0.5'].includes(skillAttribute) ? 0.5 : 1
      return mult * superEff * notEff
    }, 1)
  }

  // 4. 显示威力（四舍五入）
  const effectivePower = skillPower * stabMultiplier * typeMultiplier * statStageMultiplier
  const displayPower = Math.round(effectivePower)

  // 5. 伤害 = floor(round(攻击 × 显示威力 × 等级系数) / 防御) × 连击 × 减伤
  const raw = Math.round(attackStat * displayPower * levelCoeff) / defenseStat
  const finalDamage = Math.floor(raw) * comboCount * damageReduction

  // 6. 有效性标签
  const effectiveness =
    typeMultiplier >= 2 ? 'super' :
    typeMultiplier === 1 ? 'normal' :
    typeMultiplier > 0 ? 'notVery' : 'immune'

  return {
    skill: {
      id: '',
      name: skillName,
      attribute: skillAttribute,
      category: skillCategory as DamageResult['skill']['category'],
      power: skillPower,
      energy: 0,
    },
    attacker: attackerName,
    defender: defenderName,
    effectivePower,
    displayPower,
    stabMultiplier,
    typeMultiplier,
    statStageMultiplier,
    rawDamage: Math.floor(raw),
    finalDamage,
    isCritical: false,
    effectiveness,
  }
}

/**
 * 计算攻防等级倍率
 *
 * 公式:
 *   (1 + 攻击提升% + 对方防御下降%) / (1 + 攻击下降% + 对方防御提升%)
 *
 * @param atkStages 攻击方攻击等级变化 (-6 到 +6)
 * @param defStages 防御方防御等级变化 (-6 到 +6)
 */
export function calcStatStageMultiplier(atkStages: number, defStages: number): number {
  const atkPct = Math.max(0, atkStages) * 0.1   // 攻击提升
  const atkDown = Math.max(0, -atkStages) * 0.1  // 攻击下降（对方视角）
  const defPct = Math.max(0, defStages) * 0.1    // 防御提升
  const defDown = Math.max(0, -defStages) * 0.1  // 防御下降

  return (1 + atkPct + defDown) / (1 + atkDown + defPct)
}

/**
 * 便捷函数：从 BattlePet + Skill 直接计算伤害
 * 自动提取攻击/防御面板值，处理属性克制和本系
 */
export function calcDamageFromBattle(
  skill: Skill,
  attacker: BattlePet,
  defender: BattlePet,
  attackerBuffs: Buff[] = [],
  defenderBuffs: Buff[] = [],
  typeChart?: Record<string, Record<string, Record<string, string[]>>>
): DamageResult {
  const isPhysical = skill.category === '物攻'
  const attackStat = isPhysical ? attacker.computedStats.physicalAttack : attacker.computedStats.magicAttack
  const defenseStat = isPhysical ? defender.computedStats.physicalDefense : defender.computedStats.magicDefense

  // 从 buffs 中提取攻防等级
  const atkBuff = attackerBuffs.find(b =>
    isPhysical ? b.type.includes('physicalAttack') : b.type.includes('magicAttack')
  )
  const defBuff = defenderBuffs.find(b =>
    isPhysical ? b.type.includes('physicalDefense') : b.type.includes('magicDefense')
  )
  const stageMult = calcStatStageMultiplier(
    atkBuff?.stages || 0,
    defBuff?.stages || 0
  )

  return calcDamage({
    attackStat,
    attackerAttribute: attacker.attributes[0], // 主属性
    defenseStat,
    defenderAttributes: defender.attributes,
    skillAttribute: skill.attribute,
    skillPower: skill.power,
    skillCategory: skill.category,
    level: attacker.level,
    statStageMultiplier: stageMult,
    typeChart,
    attackerName: attacker.name,
    defenderName: defender.name,
    skillName: skill.name,
  })
}

/** 保留旧的 calcDamage 签名兼容 BattlePanel 组件中直接调用 */
export function calcDamageBattleShortcut(
  skill: Skill,
  attacker: BattlePet,
  defender: BattlePet,
  _attackerBuffs: Buff[] = [],
  _defenderBuffs: Buff[] = []
): DamageResult {
  return calcDamageFromBattle(skill, attacker, defender)
}
