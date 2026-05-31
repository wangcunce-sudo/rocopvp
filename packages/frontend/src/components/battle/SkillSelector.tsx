import type { Skill } from '@rocopvp/shared'
import { ATTRIBUTE_COLORS, ATTRIBUTE_NAMES } from '@rocopvp/shared'

interface SkillSelectorProps {
  availableSkills: string[]
  allSkills: Skill[]
  selected: string[]
  maxSlots: number
  onChange: (selected: string[]) => void
}

export default function SkillSelector({
  availableSkills,
  allSkills,
  selected,
  maxSlots,
  onChange,
}: SkillSelectorProps) {
  const skillMap = new Map(allSkills.map(s => [s.id, s]))
  const isFull = selected.length >= maxSlots

  function toggle(skillId: string) {
    if (selected.includes(skillId)) {
      onChange(selected.filter(id => id !== skillId))
    } else if (selected.length < maxSlots) {
      onChange([...selected, skillId])
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">技能选择</span>
        <span className="text-gray-500">
          已选 {selected.length} / {maxSlots}
        </span>
      </div>
      <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
        {availableSkills.map(skillId => {
          const skill = skillMap.get(skillId)
          if (!skill) return null
          const isSelected = selected.includes(skillId)
          const disabled = !isSelected && isFull
          const attrColor = ATTRIBUTE_COLORS[skill.attribute]

          return (
            <label
              key={skillId}
              className={`flex items-center gap-2 px-2 py-1 rounded-lg cursor-pointer text-xs transition-colors ${
                disabled
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-gray-50'
              } ${isSelected ? 'bg-blue-50 ring-1 ring-blue-200' : ''}`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                disabled={disabled}
                onChange={() => toggle(skillId)}
                className="rounded border-gray-300"
              />
              <span
                className="inline-block w-3 h-3 rounded-sm flex-shrink-0"
                style={{ backgroundColor: attrColor.color }}
              />
              <span className="font-medium truncate min-w-0">{skill.name}</span>
              <span className="text-gray-400">{skill.category}</span>
              {skill.power > 0 && (
                <span className="text-orange-500 font-medium">威力{skill.power}</span>
              )}
              <span className="text-blue-400 ml-auto">{skill.energy}能量</span>
            </label>
          )
        })}
        {availableSkills.length === 0 && (
          <p className="text-xs text-gray-400 py-2 text-center">无可选技能</p>
        )}
      </div>
    </div>
  )
}
