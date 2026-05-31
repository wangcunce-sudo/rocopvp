import { useState } from 'react'
import type { Pet, Skill } from '@rocopvp/shared'
import { ATTRIBUTE_COLORS, ATTRIBUTE_NAMES, ATTRIBUTE_ICONS } from '@rocopvp/shared'

interface EnemySkillModalProps {
  pet: Pet
  knownSkills: string[]
  skillMap: Map<string, Skill>
  onConfirm: (name: string) => void
  onClose: () => void
}

export default function EnemySkillModal({
  pet, knownSkills, skillMap, onConfirm, onClose,
}: EnemySkillModalProps) {
  const [query, setQuery] = useState('')
  const allSkillNames = [...new Set([...pet.skills.map(s => s.name), ...pet.bloodlineSkills])]
  const filtered = query
    ? allSkillNames.filter(n => n.includes(query))
    : allSkillNames

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-96 max-h-[60vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-3 border-b border-gray-100">
          <h3 className="font-bold text-sm">确认敌方 {pet.nameZh} 的技能</h3>
          <p className="text-xs text-gray-400 mt-1">选择你看到的敌方技能</p>
        </div>
        <div className="p-2 border-b border-gray-100">
          <input
            type="text"
            placeholder="搜索技能..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full px-2 py-1 border border-gray-200 rounded-lg text-sm outline-none"
          />
        </div>
        <div className="max-h-64 overflow-y-auto p-2 space-y-1">
          {filtered.map(name => {
            const sk = skillMap.get(name)
            const known = knownSkills.includes(name)
            return (
              <button
                key={name}
                onClick={() => onConfirm(name)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                  known ? 'bg-red-50 border border-red-200' : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <span
                  className="w-3 h-3 rounded flex items-center justify-center text-white text-[8px] font-bold shrink-0"
                  style={{ backgroundColor: sk ? (ATTRIBUTE_COLORS[sk.attribute]?.color || '#999') : '#ccc' }}
                >
                  {sk ? (ATTRIBUTE_NAMES[sk.attribute]?.charAt(0) || '') : ''}
                </span>
                <span className="flex-1 font-medium">{name}</span>
                {sk && <span className="text-gray-400">{sk.category} {sk.power > 0 ? sk.power : ''} E{sk.energy}</span>}
                {known && <span className="text-red-400 text-[10px]">已确认</span>}
              </button>
            )
          })}
        </div>
        <div className="p-2 border-t border-gray-100">
          <button onClick={onClose} className="w-full py-1.5 rounded-lg bg-gray-100 text-sm text-gray-600 hover:bg-gray-200">
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
