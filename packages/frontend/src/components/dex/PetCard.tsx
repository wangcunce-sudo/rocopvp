import { useState } from 'react'
import type { Pet } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS, getPetImagePath } from '@rocopvp/shared'

interface PetCardProps {
  pet: Pet
  onClick: (pet: Pet) => void
}

export default function PetCard({ pet, onClick }: PetCardProps) {
  const [imgError, setImgError] = useState(false)

  return (
    <button
      type="button"
      onClick={() => onClick(pet)}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden cursor-pointer
        transition-all duration-200 hover:scale-105 hover:shadow-md
        focus:outline-none focus:ring-2 focus:ring-orange-300
        w-full text-left"
    >
      {/* 立绘缩略图 */}
      <div className="aspect-square bg-orange-50 flex items-center justify-center overflow-hidden">
        {imgError ? (
          <span className="text-5xl text-gray-300 font-bold">
            NO.{pet.id}
          </span>
        ) : (
          <img
            src={getPetImagePath(pet.id, pet.image)}
            alt={pet.nameZh}
            className="w-full h-full object-contain p-2"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        )}
      </div>

      {/* 底部信息 */}
      <div className="p-3 space-y-1.5">
        <span className="text-xs text-gray-400 font-mono">
          NO.{String(pet.id).padStart(3, '0')}
        </span>
        <h3 className="text-sm font-bold text-gray-800 truncate">
          {pet.nameZh}
        </h3>
        <div className="flex flex-wrap gap-1">
          {pet.attributes.map((attr) => {
            const colors = ATTRIBUTE_COLORS[attr]
            return (
              <span
                key={attr}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: colors.bg,
                  color: colors.text,
                }}
              >
                <img
                  src={ATTRIBUTE_ICONS[attr]}
                  alt={ATTRIBUTE_NAMES[attr]}
                  className="w-3.5 h-3.5 object-contain"
                  loading="lazy"
                />
              </span>
            )
          })}
        </div>
      </div>
    </button>
  )
}
