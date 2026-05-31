import { useMemo } from 'react'
import type { BattlePet, AttributeKey } from '@rocopvp/shared'
import { getTypeMultiplier, ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS } from '@rocopvp/shared'
import { useDexStore } from '@/store/dexStore'

/** 所有 18 种属性 */
const ALL_ATTRIBUTES: AttributeKey[] = [
  'normal', 'light', 'fire', 'water', 'ice', 'grass',
  'ground', 'electric', 'poison', 'bug', 'fighting', 'wing',
  'cute', 'ghost', 'demon', 'mechanical', 'fantasy', 'dragon',
]

interface WeaknessTagsProps {
  pet: BattlePet       // 我方精灵
  opponent: BattlePet | null  // 对方精灵
}

/**
 * 计算对方精灵的弱点属性（对我方精灵的属性技能，对方被克制 ≥2x 的属性）
 * 这里显示的是：用哪些属性打对方有克制效果
 */
export default function WeaknessTags({ pet, opponent }: WeaknessTagsProps) {
  const typeChart = useDexStore(s => s.attributes)

  const weaknesses = useMemo(() => {
    if (!opponent || !typeChart || typeChart.length === 0) return [] as AttributeKey[]
    // 遍历我方所有属性，看哪个属性克制对方
    // 更准确：遍历所有 18 种属性，看对对方的结果是多少倍
    return ALL_ATTRIBUTES.filter(attr => {
      const multiplier = getTypeMultiplier(attr, opponent.attributes, typeChart as any)
      return multiplier >= 2
    })
  }, [opponent, typeChart])

  if (!opponent) {
    return (
      <div className="bg-white rounded-lg p-2 border border-gray-100">
        <h4 className="text-xs font-medium text-gray-600 mb-1">弱点分析</h4>
        <p className="text-[10px] text-gray-400">等待对方选择出战精灵...</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-2 border border-gray-100">
      <h4 className="text-xs font-medium text-gray-600 mb-1">弱点分析</h4>
      <p className="text-[10px] text-gray-400 mb-1">对方 {opponent.name} 的弱点：</p>

      {weaknesses.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {weaknesses.map(attr => (
            <span
              key={attr}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium"
              style={{
                backgroundColor: ATTRIBUTE_COLORS[attr]?.bg || '#eee',
                color: ATTRIBUTE_COLORS[attr]?.text || '#333',
              }}
            >
              <img src={ATTRIBUTE_ICONS[attr]} className="w-3 h-3 object-contain" alt="" />
              {ATTRIBUTE_NAMES[attr]} 2x
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[10px] text-gray-400">无显著弱点</p>
      )}
    </div>
  )
}
