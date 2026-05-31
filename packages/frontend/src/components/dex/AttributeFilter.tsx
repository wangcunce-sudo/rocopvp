import type { AttributeKey } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS } from '@rocopvp/shared'

interface AttributeFilterProps {
  selected: AttributeKey | null
  onSelect: (attr: AttributeKey | null) => void
}

const ALL_ATTRIBUTES: AttributeKey[] = [
  'normal', 'light', 'fire', 'water', 'ice', 'grass',
  'ground', 'electric', 'poison', 'bug', 'fighting', 'wing',
  'cute', 'ghost', 'demon', 'mechanical', 'fantasy', 'dragon',
]

export default function AttributeFilter({ selected, onSelect }: AttributeFilterProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1
          ${selected === null
            ? 'bg-gray-700 text-white ring-2 ring-gray-400'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
      >
        全部
      </button>
      {ALL_ATTRIBUTES.map((attr) => {
        const colors = ATTRIBUTE_COLORS[attr]
        const isSelected = selected === attr
        return (
          <button
            key={attr}
            type="button"
            onClick={() => onSelect(isSelected ? null : attr)}
            className="shrink-0 px-2 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1"
            style={{
              backgroundColor: isSelected ? colors.color : colors.bg,
              color: isSelected ? '#fff' : colors.text,
              border: isSelected ? '2px solid currentColor' : '2px solid transparent',
            }}
          >
            <img
              src={ATTRIBUTE_ICONS[attr]}
              alt={ATTRIBUTE_NAMES[attr]}
              className="w-4 h-4 object-contain"
              loading="lazy"
            />
            {ATTRIBUTE_NAMES[attr]}
          </button>
        )
      })}
    </div>
  )
}
