import { useState, useEffect } from 'react'
import type { Pet } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS, getPetImagePath } from '@rocopvp/shared'

interface PetDetailProps {
  pet: Pet | null
  open: boolean
  onClose: () => void
}

const STAT_LABELS: Record<string, string> = {
  health: 'HP',
  physicalAttack: '物攻',
  magicAttack: '魔攻',
  physicalDefense: '物防',
  magicDefense: '魔防',
  speed: '速度',
}

const STAT_ORDER: (keyof Pet['stats'])[] = [
  'health',
  'physicalAttack',
  'magicAttack',
  'physicalDefense',
  'magicDefense',
  'speed',
]

const MAX_STAT = 200

function StatBarRow({ label, value }: { label: string; value: number }) {
  const pct = Math.min((value / MAX_STAT) * 100, 100)
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-10 text-right text-gray-500 font-medium shrink-0">
        {label}
      </span>
      <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            backgroundColor: value >= 150 ? '#f87171' : value >= 100 ? '#fbbf24' : '#60a5fa',
          }}
        />
      </div>
      <span className="w-8 text-right text-gray-700 font-mono text-xs">{value}</span>
    </div>
  )
}

export default function PetDetail({ pet, open, onClose }: PetDetailProps) {
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open || !pet) return null

  const sortedSkills = [...pet.skills].sort((a, b) => a.level - b.level)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 关闭按钮 */}
        <div className="sticky top-0 bg-white rounded-t-2xl flex justify-end p-3 z-10">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100
              text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
          >
            x
          </button>
        </div>

        <div className="px-6 pb-6 flex flex-col md:flex-row gap-6">
          {/* 左侧：大图立绘 */}
          <div className="shrink-0 w-full md:w-64 aspect-square bg-orange-50 rounded-xl flex items-center justify-center overflow-hidden">
            {imgError ? (
              <span className="text-5xl text-gray-300 font-bold">
                NO.{pet.id}
              </span>
            ) : (
              <img
                src={getPetImagePath(pet.id, pet.image)}
                alt={pet.nameZh}
                className="w-full h-full object-contain p-4"
                onError={() => setImgError(true)}
              />
            )}
          </div>

          {/* 右侧：信息 */}
          <div className="flex-1 min-w-0 space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{pet.nameZh}</h2>
              <span className="text-sm text-gray-400 font-mono">
                NO.{String(pet.id).padStart(3, '0')}
              </span>
            </div>

            {/* 属性标签 */}
            <div className="flex flex-wrap gap-1.5">
              {pet.attributes.map((attr) => {
                const colors = ATTRIBUTE_COLORS[attr]
                return (
                  <span
                    key={attr}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: colors.bg,
                      color: colors.text,
                    }}
                  >
                    <img
                      src={ATTRIBUTE_ICONS[attr]}
                      alt={ATTRIBUTE_NAMES[attr]}
                      className="w-4 h-4 object-contain"
                      loading="lazy"
                    />
                    {ATTRIBUTE_NAMES[attr]}
                  </span>
                )
              })}
            </div>

            {/* 种族值 */}
            <div>
              <h3 className="text-sm font-bold text-gray-600 mb-2">
                种族值
                <span className="ml-2 text-orange-500 font-mono">{pet.stats.baseStats}</span>
              </h3>
              <div className="space-y-1.5">
                {STAT_ORDER.map((key) => (
                  <StatBarRow
                    key={key}
                    label={STAT_LABELS[key]}
                    value={pet.stats[key]}
                  />
                ))}
              </div>
            </div>

            {/* 特性 */}
            <div>
              <h3 className="text-sm font-bold text-gray-600 mb-1">特性</h3>
              <div className="bg-orange-50 rounded-lg px-3 py-2">
                <span className="font-semibold text-gray-800 text-sm">
                  {pet.traitName}
                </span>
                {pet.traitDescription && (
                  <p className="text-xs text-gray-500 mt-0.5">{pet.traitDescription}</p>
                )}
              </div>
            </div>

            {/* 可学技能列表 */}
            {sortedSkills.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-600 mb-2">
                  可学技能 ({sortedSkills.length})
                </h3>
                <div className="grid grid-cols-2 gap-1 max-h-48 overflow-y-auto">
                  {sortedSkills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex items-center gap-2 px-2 py-1 rounded-lg text-sm
                        bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <span className="text-xs text-gray-400 font-mono w-8 shrink-0">
                        Lv.{skill.level}
                      </span>
                      <span className="text-gray-700 truncate">{skill.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 血脉技能列表 */}
            {pet.bloodlineSkills.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-red-500 mb-2">
                  血脉技能 ({pet.bloodlineSkills.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {pet.bloodlineSkills.map((name) => (
                    <span
                      key={name}
                      className="inline-block px-3 py-1 rounded-full text-xs font-semibold
                        bg-red-50 text-red-600 border border-red-200"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
