import type { PlayerPetConfig, EnemyPetConfig } from '../../store/battleStore'
import { getPetImagePath, ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS } from '@rocopvp/shared'
import type { AttributeKey } from '@rocopvp/shared'

interface PetSlotProps {
  index: number
  pet: PlayerPetConfig | EnemyPetConfig | null
  isActive: boolean
  side: 'my' | 'enemy'
  onClick: () => void
  onRemove?: () => void
}

export default function PetSlot({ index, pet, isActive, side, onClick, onRemove }: PetSlotProps) {
  const accentColor = side === 'my' ? 'blue' : 'red'

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all text-left ${
        isActive
          ? side === 'my'
            ? 'border-blue-500 bg-blue-100'
            : 'border-red-500 bg-red-100'
          : pet
            ? 'border-gray-200 bg-white hover:border-gray-300'
            : 'border-dashed border-gray-300 text-gray-400 hover:border-gray-400'
      }`}
    >
      {pet ? (
        <>
          <img
            src={getPetImagePath(pet.pet.id, pet.pet.image)}
            alt={pet.pet.nameZh}
            className="w-8 h-8 object-contain shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
          <span className="flex-1 text-sm font-medium truncate text-gray-800">
            {pet.pet.nameZh}
          </span>
          {/* 属性图标 */}
          <span className="flex gap-0.5 shrink-0">
            {pet.pet.attributes.map(attr => (
              <img
                key={attr}
                src={ATTRIBUTE_ICONS[attr as AttributeKey]}
                alt={ATTRIBUTE_NAMES[attr as AttributeKey]}
                className="w-4 h-4 object-contain"
                title={ATTRIBUTE_NAMES[attr as AttributeKey]}
              />
            ))}
          </span>
          {isActive && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
              side === 'my' ? 'bg-blue-200 text-blue-700' : 'bg-red-200 text-red-700'
            }`}>
              出战
            </span>
          )}
          {onRemove && (
            <button
              onClick={e => { e.stopPropagation(); onRemove() }}
              className="text-gray-400 hover:text-red-400 text-lg leading-none shrink-0 ml-1"
              title="移除"
            >
              ×
            </button>
          )}
        </>
      ) : (
        <span className="w-full text-center text-sm">+ 添加精灵</span>
      )}
    </button>
  )
}
