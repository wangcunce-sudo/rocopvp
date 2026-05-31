import { useMemo } from 'react'
import type { PlayerPetConfig, EnemyPetConfig } from '../../store/battleStore'
import type { Skill } from '@rocopvp/shared'
import PetSlot from './PetSlot'

interface TeamColumnProps {
  side: 'my' | 'enemy'
  pets: (PlayerPetConfig | EnemyPetConfig)[]
  activeIndex: number
  skillMap: Map<string, Skill>
  onSlotClick: (index: number) => void
  onAddPet: () => void
  onRemovePet: (index: number) => void
  onOpenTeamPreset?: () => void
}

export default function TeamColumn({
  side, pets, activeIndex, skillMap,
  onSlotClick, onAddPet, onRemovePet, onOpenTeamPreset,
}: TeamColumnProps) {
  // 不再需要 activePet / battlePet
  const panelClass = side === 'my'
    ? 'border-blue-300 bg-blue-50/50'
    : 'border-red-300 bg-red-50/50'

  const titleColor = side === 'my' ? 'text-blue-700' : 'text-red-700'
  const buttonClass = side === 'my'
    ? 'border-blue-300 text-blue-600 hover:bg-blue-100'
    : 'border-red-300 text-red-600 hover:bg-red-100'

  const presetBtnClass = side === 'my'
    ? 'bg-blue-500 text-white hover:bg-blue-600'
    : 'bg-red-500 text-white hover:bg-red-600'

  return (
    <div className="space-y-3">
      {/* 团队列表 */}
      <div className={`rounded-2xl border-2 p-4 ${panelClass}`}>
        {/* 标题 + 导入/保存按钮 */}
        <div className="flex items-center justify-between mb-3">
          <h2 className={`text-lg font-bold ${titleColor}`}>
            {side === 'my' ? '我方团队' : '敌方团队'}
            <span className="ml-1 text-sm font-normal opacity-60">{pets.length}/6</span>
          </h2>
          {onOpenTeamPreset && (
            <button
              onClick={onOpenTeamPreset}
              className={`text-xs px-2.5 py-1 rounded-lg transition-colors ${presetBtnClass}`}
            >
              队伍预设
            </button>
          )}
        </div>

        {/* 6 个精灵格子 */}
        <div className="space-y-2">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <PetSlot
              key={i}
              index={i}
              pet={pets[i] || null}
              isActive={i === activeIndex}
              side={side}
              onClick={() => onSlotClick(i)}
              onRemove={() => onRemovePet(i)}
            />
          ))}
        </div>

        {/* 添加按钮：仅在少于6只时显示 */}
        {pets.length < 6 && (
          <button
            onClick={onAddPet}
            className={`mt-2 w-full py-1.5 rounded-lg border-2 border-dashed text-sm transition-colors ${buttonClass}`}
          >
            + 添加精灵
          </button>
        )}
      </div>
    </div>
  )
}
