import type { AttributeKey } from '../types/attribute'

/**
 * 计算属性克制倍率
 * 攻击方技能属性 vs 防御方精灵属性
 *
 * @param attackType 攻击技能属性
 * @param defenseTypes 防御方精灵属性（通常1-2个）
 * @param typeChart 18×18 克制矩阵
 * @returns 综合克制倍率（0 / 0.5 / 1 / 2 / 4）
 */
export function getTypeMultiplier(
  attackType: AttributeKey,
  defenseTypes: AttributeKey[],
  typeChart: Record<string, Record<string, Record<string, string[]>>>,
): number {
  return defenseTypes.reduce((multiplier, defType) => {
    const defense = typeChart[defType]
    if (!defense) return multiplier

    // offense 存储了 "克制此属性" 的倍率
    const superEffective = Array.isArray(defense['2.0']) && defense['2.0'].includes(attackType) ? 2 : 1
    const notEffective = Array.isArray(defense['0.5']) && defense['0.5'].includes(attackType) ? 0.5 : 1

    return multiplier * superEffective * notEffective
  }, 1)
}

/**
 * 获取完整的属性克制分析（用于 UI 展示）
 */
export function getTypeEffectiveness(
  attackType: AttributeKey,
  defenseTypes: AttributeKey[],
  typeChart: Record<string, Record<string, Record<string, string[]>>>,
): { multiplier: number; label: string; color: string } {
  const multiplier = getTypeMultiplier(attackType, defenseTypes, typeChart)
  if (multiplier === 0) return { multiplier, label: '无效', color: 'text-gray-400' }
  if (multiplier >= 4) return { multiplier, label: '效果拔群', color: 'text-red-500' }
  if (multiplier === 2) return { multiplier, label: '克制', color: 'text-orange-500' }
  if (multiplier === 1) return { multiplier, label: '普通', color: 'text-gray-600' }
  if (multiplier === 0.5) return { multiplier, label: '抵抗', color: 'text-green-500' }
  return { multiplier, label: '效果不好', color: 'text-green-700' }
}
