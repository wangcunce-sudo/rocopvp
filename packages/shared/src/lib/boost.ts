import type { Buff } from '../types/battle'

/**
 * 属性增强配置
 * 游戏中不同增效技能的倍率和影响属性不同
 */
export const STAT_BOOST_CONFIG = {
  /** 力量增效：物攻 +100% = +10 层×10% */
  physicalAttack: { label: '物攻', step: 0.1, stepLabel: '10%', maxStacks: 6 },
  /** 魔法增效：魔攻 +70% = +7 层×10% */
  magicAttack:    { label: '魔攻', step: 0.1, stepLabel: '10%', maxStacks: 7 },
  /** 铁壁/自我防御等：物防 + */
  physicalDefense: { label: '物防', step: 0.1, stepLabel: '10%', maxStacks: 6 },
  /** 魔抗等：魔防 + */
  magicDefense:    { label: '魔防', step: 0.1, stepLabel: '10%', maxStacks: 6 },
  /** 速度强化：速度 +10 点/层（不是百分比） */
  speed:          { label: '速度', step: 10, stepLabel: '10点', maxStacks: 6, isPoint: true },
  /** 物攻下降 */
  physicalAttackDown: { label: '物攻▼', step: 0.1, stepLabel: '10%', maxStacks: 6 },
  /** 魔攻下降 */
  magicAttackDown:    { label: '魔攻▼', step: 0.1, stepLabel: '10%', maxStacks: 6 },
}

export type BoostType = keyof typeof STAT_BOOST_CONFIG

/**
 * 从 buffs 中获取指定属性的增强层数
 */
export function getBoostStacks(buffs: Buff[], type: string): number {
  const buff = buffs.find(b => b.type === type)
  return buff ? buff.stages : 0
}

/**
 * 计算属性增强后的实际倍率
 * @param buffs 当前 buff 列表
 * @param statKey 属性 key（physicalAttack/magicAttack/speed 等）
 * @returns 倍率（1.0 = 无增强）
 */
export function calcBoostMultiplier(buffs: Buff[], statKey: string): number {
  const stacks = getBoostStacks(buffs, statKey)
  if (stacks === 0) return 1.0
  const cfg = STAT_BOOST_CONFIG[statKey as keyof typeof STAT_BOOST_CONFIG]
  if (!cfg) return 1.0
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((cfg as any).isPoint) {
    return stacks * (cfg as any).step
  }
  return 1 + stacks * cfg.step
}

/**
 * 获取增强效果的文字描述
 */
export function getBoostDescription(buffs: Buff[], statKey: string): string {
  const stacks = getBoostStacks(buffs, statKey)
  if (stacks === 0) return ''
  const cfg = STAT_BOOST_CONFIG[statKey as keyof typeof STAT_BOOST_CONFIG]
  if (!cfg) return `Lv.${stacks}`
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((cfg as any).isPoint) {
    return `Lv.${stacks}（+${(stacks * (cfg as any).step).toFixed(0)}）`
  }
  return `Lv.${stacks}（+${(stacks * cfg.step * 100).toFixed(0)}%）`
}

/**
 * 创建属性增强 Buff（用于 UI 操作）
 */
export function makeBoostBuff(
  statKey: string,
  stacks: number,
  source: string = '手动',
): Buff {
  return {
    type: statKey,
    stages: stacks,
    source,
  }
}
