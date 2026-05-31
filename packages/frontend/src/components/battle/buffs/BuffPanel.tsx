import { useState } from 'react'
import type { Buff } from '@rocopvp/shared'
import { getBoostStacks, STAT_BOOST_CONFIG, getBoostDescription, makeBoostBuff } from '@rocopvp/shared'
import type { BoostType } from '@rocopvp/shared'

interface BuffPanelProps {
  side: 'my' | 'enemy'
  buffs: Buff[]
  onAddBuff: (buff: Buff) => void
  onRemoveBuff: (type: string) => void
}

/** 可用的 buff 类型列表 */
const BUFF_OPTIONS: { type: BoostType | string; label: string; category: 'boost' | 'debuff' }[] = [
  { type: 'physicalAttack', label: '物攻+', category: 'boost' },
  { type: 'magicAttack', label: '魔攻+', category: 'boost' },
  { type: 'physicalDefense', label: '物防+', category: 'boost' },
  { type: 'magicDefense', label: '魔防+', category: 'boost' },
  { type: 'speed', label: '速度+', category: 'boost' },
  { type: 'physicalAttackDown', label: '物攻▼', category: 'debuff' },
  { type: 'magicAttackDown', label: '魔攻▼', category: 'debuff' },
  { type: 'physicalDefenseDown', label: '物防▼', category: 'debuff' },
  { type: 'magicDefenseDown', label: '魔防▼', category: 'debuff' },
  { type: 'speedDown', label: '速度▼', category: 'debuff' },
]

export default function BuffPanel({ side, buffs, onAddBuff, onRemoveBuff }: BuffPanelProps) {
  const [showPanel, setShowPanel] = useState(false)
  const [selectedType, setSelectedType] = useState<string>('physicalAttack')
  const [selectedStacks, setSelectedStacks] = useState(1)

  const handleAdd = () => {
    const cfg = (STAT_BOOST_CONFIG as Record<string, { maxStacks: number } | undefined>)[selectedType]
    const max = cfg?.maxStacks || 6
    const current = getBoostStacks(buffs, selectedType)
    const newStacks = Math.min(max, current + selectedStacks)
    onAddBuff(makeBoostBuff(selectedType, newStacks, '手动'))
    setShowPanel(false)
  }

  const handleRemove = (type: string) => {
    onRemoveBuff(type)
  }

  const boostBuffs = buffs.filter(b => !b.type.endsWith('Down'))
  const debuffBuffs = buffs.filter(b => b.type.endsWith('Down'))

  const colorOf = (type: string) => {
    if (type.includes('physicalAttack') && !type.includes('Down')) return 'text-red-500 bg-red-50'
    if (type.includes('magicAttack') && !type.includes('Down')) return 'text-blue-500 bg-blue-50'
    if (type.includes('speed') && !type.includes('Down')) return 'text-cyan-500 bg-cyan-50'
    if (type.includes('Down')) return 'text-gray-500 bg-gray-100 line-through'
    return 'text-green-500 bg-green-50'
  }

  return (
    <div className="bg-white rounded-lg p-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-600">增益/减益</span>
        <button
          onClick={() => setShowPanel(!showPanel)}
          className="text-xs text-blue-500 hover:text-blue-600"
        >
          {showPanel ? '取消' : '+ 添加'}
        </button>
      </div>

      {/* 当前生效的 buff 列表 */}
      {(boostBuffs.length > 0 || debuffBuffs.length > 0) && (
        <div className="space-y-1 mb-2">
          {[...boostBuffs, ...debuffBuffs].map(b => (
            <div key={b.type} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded ${colorOf(b.type)}`}>
              <span className="flex-1">
                {getBoostDescription([b], b.type) || `${b.type} Lv.${b.stages}`}
              </span>
              <button onClick={() => handleRemove(b.type)} className="text-gray-400 hover:text-red-400 ml-1">
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 添加面板 */}
      {showPanel && (
        <div className="border border-gray-200 rounded-lg p-2 space-y-2">
          <div>
            <div className="text-[10px] text-gray-400 mb-1">选择属性</div>
            <div className="grid grid-cols-2 gap-1">
              {BUFF_OPTIONS.map(opt => (
                <button
                  key={opt.type}
                  onClick={() => setSelectedType(opt.type)}
                  className={`text-xs px-2 py-1 rounded ${
                    selectedType === opt.type
                      ? 'bg-blue-500 text-white'
                      : opt.category === 'boost'
                        ? 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                        : 'bg-gray-50 border border-gray-200 hover:bg-gray-100 line-through text-gray-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400">层数</span>
            {[1, 2, 3, 6].map(n => (
              <button
                key={n}
                onClick={() => setSelectedStacks(n)}
                className={`text-xs px-2 py-0.5 rounded ${
                  selectedStacks === n ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                +{n}
              </button>
            ))}
          </div>
          <button
            onClick={handleAdd}
            className="w-full py-1 rounded bg-blue-500 text-white text-xs font-medium hover:bg-blue-600"
          >
            确认添加
          </button>
        </div>
      )}

      {boostBuffs.length === 0 && debuffBuffs.length === 0 && !showPanel && (
        <div className="text-xs text-gray-300 text-center py-1">暂无增益/减益</div>
      )}
    </div>
  )
}
