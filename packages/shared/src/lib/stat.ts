import type { ComputedStats } from '../types/battle'
import type { IndividualValues, PetStats } from '../types/pet'
import { NATURE_MODIFIERS, type NatureKey } from '../types/pet'

/** 性格修正倍率映射 */
const NATURE_MULTIPLIER = {
  up: 1.1,
  neutral: 1.0,
  down: 0.9,
} as const

type StatMultiplier = typeof NATURE_MULTIPLIER[keyof typeof NATURE_MULTIPLIER]

/** 属性范围（最小值 ~ 最大值） */
export interface StatRange {
  min: number
  max: number
}

/** 完整面板值范围 */
export type ComputedStatsRange = Record<keyof ComputedStats, StatRange>

/**
 * 获取性格对指定属性的修正倍率
 *
 * @param nature 性格 key
 * @param stat 属性名 (physicalAttack, magicAttack, speed, ...)
 * @returns 修正倍率 (0.9 / 1.0 / 1.1)
 */
export function getNatureMultiplier(nature: string, stat: keyof PetStats): number {
  const mod = NATURE_MODIFIERS[nature as keyof typeof NATURE_MODIFIERS]
  if (!mod) return NATURE_MULTIPLIER.neutral

  if (mod.up === stat) return NATURE_MULTIPLIER.up
  if (mod.down === stat) return NATURE_MULTIPLIER.down
  return NATURE_MULTIPLIER.neutral
}

/**
 * 计算面板值
 *
 * 公式（已验证）:
 *   round((round(1.1 × (种族值 + 3 × 个体值)) + 10) × 性格修正) + 50
 *
 * @param baseStat 种族值
 * @param iv 个体值 (0-31)
 * @param nature 性格修正倍率 (0.9 / 1.0 / 1.1)
 */
export function calcStat(baseStat: number, iv: number, natureMultiplier: number): number {
  return Math.round((Math.round(1.1 * (baseStat + 3 * iv)) + 10) * natureMultiplier) + 50
}

/**
 * 计算精灵的完整面板值
 *
 * @param baseStats 种族值
 * @param ivs 个体值
 * @param nature 性格
 * @returns 计算后的面板值
 */
export function calcAllStats(
  baseStats: PetStats,
  ivs: IndividualValues,
  nature: string,
): ComputedStats {
  return {
    health: calcStat(baseStats.health, ivs.health, 1.0),  // HP 不受性格影响
    physicalAttack: calcStat(baseStats.physicalAttack, ivs.physicalAttack, getNatureMultiplier(nature, 'physicalAttack')),
    magicAttack: calcStat(baseStats.magicAttack, ivs.magicAttack, getNatureMultiplier(nature, 'magicAttack')),
    physicalDefense: calcStat(baseStats.physicalDefense, ivs.physicalDefense, getNatureMultiplier(nature, 'physicalDefense')),
    magicDefense: calcStat(baseStats.magicDefense, ivs.magicDefense, getNatureMultiplier(nature, 'magicDefense')),
    speed: calcStat(baseStats.speed, ivs.speed, getNatureMultiplier(nature, 'speed')),
  }
}

/**
 * 计算某个属性在所有性格和 IV (0~31) 范围内的面板值范围
 *
 * 遍历全部 25 种性格，取各性格下 IV=0 和 IV=31 的面板值，
 * 再从所有结果中取全局最小和最大值。
 *
 * @param baseStat 种族值
 * @param stat 属性名（HP 固定 1.0，其余遍历性格修正）
 */
export function calcStatRange(baseStat: number, stat: keyof PetStats): StatRange {
  const IV_MIN = 0
  const IV_MAX = 31
  const natureKeys = Object.keys(NATURE_MODIFIERS) as NatureKey[]

  let min = Infinity
  let max = -Infinity

  for (const nature of natureKeys) {
    const mult = stat === 'health' ? 1.0 : getNatureMultiplier(nature, stat)
    const low = calcStat(baseStat, IV_MIN, mult)
    const high = calcStat(baseStat, IV_MAX, mult)
    if (low < min) min = low
    if (high > max) max = high
  }

  return { min, max }
}

/**
 * 计算精灵的全属性面板值范围（用于敌方精灵的估算显示）
 *
 * @param baseStats 种族值
 */
export function calcAllStatsRange(baseStats: PetStats): ComputedStatsRange {
  return {
    health: calcStatRange(baseStats.health, 'health'),
    physicalAttack: calcStatRange(baseStats.physicalAttack, 'physicalAttack'),
    magicAttack: calcStatRange(baseStats.magicAttack, 'magicAttack'),
    physicalDefense: calcStatRange(baseStats.physicalDefense, 'physicalDefense'),
    magicDefense: calcStatRange(baseStats.magicDefense, 'magicDefense'),
    speed: calcStatRange(baseStats.speed, 'speed'),
  }
}
