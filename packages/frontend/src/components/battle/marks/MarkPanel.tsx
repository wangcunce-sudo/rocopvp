import { useState } from 'react'
import type { Mark } from '@rocopvp/shared'
import { resolveMarks } from '@rocopvp/shared'

interface MarkPanelProps {
  side: 'my' | 'enemy'
  marks: Mark[]
  onAddMark: (mark: Mark) => void
  onRemoveMark: (type: string) => void
}

/** 常见印记类型 */
const MARK_OPTIONS = [
  { type: 'photosynthesis', label: '光合印记', desc: '每层回合结束回5能量' },
  { type: 'burn', label: '烧伤', desc: '每回合扣血，降低物攻' },
  { type: 'poison', label: '中毒', desc: '每回合扣血' },
  { type: 'paralyze', label: '麻痹', desc: '概率无法行动，速度降低' },
  { type: 'sleep', label: '睡眠', desc: '无法行动，受击概率醒' },
  { type: 'freeze', label: '冰冻', desc: '无法行动，受击概率解' },
  { type: 'custom', label: '自定义印记', desc: '手动输入类型' },
]

export default function MarkPanel({ side, marks, onAddMark, onRemoveMark }: MarkPanelProps) {
  const [showPanel, setShowPanel] = useState(false)
  const [selectedType, setSelectedType] = useState('photosynthesis')
  const [customType, setCustomType] = useState('')
  const [stacks, setStacks] = useState(1)

  const handleAdd = () => {
    const type = selectedType === 'custom' ? customType : selectedType
    if (!type) return
    const existing = marks.find(m => m.type === type)
    onAddMark({
      type,
      stacks: existing ? existing.stacks + stacks : stacks,
      source: '手动',
    })
    setShowPanel(false)
    setCustomType('')
    setStacks(1)
  }

  const handleRemove = (type: string) => {
    onRemoveMark(type)
  }

  const markColor = (type: string) => {
    if (type === 'photosynthesis') return 'text-green-500 bg-green-50'
    if (['burn','poison'].includes(type)) return 'text-orange-500 bg-orange-50'
    if (['paralyze','sleep','freeze'].includes(type)) return 'text-blue-500 bg-blue-50'
    return 'text-purple-500 bg-purple-50'
  }

  const markLabel = (type: string) => {
    const found = MARK_OPTIONS.find(m => m.type === type)
    return found ? found.label : type
  }

  return (
    <div className="bg-white rounded-lg p-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-600">印记/状态</span>
        <button
          onClick={() => setShowPanel(!showPanel)}
          className="text-xs text-blue-500 hover:text-blue-600"
        >
          {showPanel ? '取消' : '+ 添加'}
        </button>
      </div>

      {/* 当前印记列表 */}
      {marks.length > 0 && (
        <div className="space-y-1 mb-2">
          {marks.map(m => (
            <div key={m.type} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded ${markColor(m.type)}`}>
              <span className="flex-1">{markLabel(m.type)} ×{m.stacks}</span>
              <button onClick={() => handleRemove(m.type)} className="text-gray-400 hover:text-red-400 ml-1">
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
            <div className="text-[10px] text-gray-400 mb-1">选择印记类型</div>
            <div className="grid grid-cols-2 gap-1">
              {MARK_OPTIONS.map(opt => (
                <button
                  key={opt.type}
                  onClick={() => setSelectedType(opt.type)}
                  className={`text-xs px-2 py-1 rounded text-left ${
                    selectedType === opt.type
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium">{opt.label}</div>
                  <div className="text-[10px] opacity-70">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {selectedType === 'custom' && (
            <input
              type="text"
              placeholder="输入印记名称..."
              value={customType}
              onChange={e => setCustomType(e.target.value)}
              className="w-full px-2 py-1 border border-gray-200 rounded text-xs outline-none"
            />
          )}

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400">层数</span>
            {[1, 2, 3, 5].map(n => (
              <button
                key={n}
                onClick={() => setStacks(n)}
                className={`text-xs px-2 py-0.5 rounded ${
                  stacks === n ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <button
            onClick={handleAdd}
            disabled={selectedType === 'custom' && !customType}
            className="w-full py-1 rounded bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400"
          >
            确认添加
          </button>
        </div>
      )}

      {marks.length === 0 && !showPanel && (
        <div className="text-xs text-gray-300 text-center py-1">暂无印记/状态</div>
      )}
    </div>
  )
}
