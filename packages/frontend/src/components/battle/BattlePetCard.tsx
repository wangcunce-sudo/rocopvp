import type { BattlePet } from '@rocopvp/shared'
import { getPetImagePath, ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS, calcAllStatsRange } from '@rocopvp/shared'
import { useMemo } from 'react'
import type { Buff, Mark } from '@rocopvp/shared'

interface BattlePetCardProps {
  pet: BattlePet
  side: 'my' | 'enemy'
  showStats?: boolean
  showBuffs?: boolean
}

export default function BattlePetCard({
  pet, side, showStats = true, showBuffs = true,
}: BattlePetCardProps) {
  const accent = side === 'my' ? 'blue' : 'red'
  const hpRatio = pet.maxHp > 0 ? pet.currentHp / pet.maxHp : 0
  const hpColor = hpRatio > 0.5 ? 'bg-green-400' : hpRatio > 0.2 ? 'bg-yellow-400' : 'bg-red-400'

  return (
    <div className="flex gap-4">
      {/* 精灵图片 */}
      <div className="w-36 h-36 rounded-xl bg-white flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
        <img
          src={getPetImagePath(pet.petId, pet.petImage)}
          alt={pet.name}
          className="w-full h-full object-contain"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
      </div>

      {/* 信息区 */}
      <div className="flex-1 min-w-0">
        {/* 名称和属性 */}
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold text-gray-800 text-base">{pet.name}</h3>
          <span className="text-xs text-gray-400">NO.{String(pet.petId).padStart(3, '0')}</span>
          {pet.attributes.map(attr => (
            <img
              key={attr}
              src={ATTRIBUTE_ICONS[attr as keyof typeof ATTRIBUTE_ICONS]}
              alt={ATTRIBUTE_NAMES[attr as keyof typeof ATTRIBUTE_NAMES]}
              className="w-4 h-4 object-contain"
              title={ATTRIBUTE_NAMES[attr as keyof typeof ATTRIBUTE_NAMES]}
            />
          ))}
        </div>

        {/* 特性和血脉 */}
        <p className="text-xs text-gray-500 mb-0.5">特性: {pet.traitName || '无'}</p>
        {pet.bloodline && (
          <p className="text-xs text-purple-600 mb-0.5">血脉: {pet.bloodline}</p>
        )}

        {/* 能量显示 */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] text-gray-400">能量</span>
          <div className="flex gap-0.5">
            {pet.skills.map((slot, i) => (
              <div
                key={i}
                className="w-12 h-1.5 rounded-full bg-gray-100 overflow-hidden"
                title={`${slot.skill.name}: ${slot.currentEnergy}/${slot.maxEnergy}`}
              >
                <div
                  className="h-full bg-cyan-400 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (slot.currentEnergy / Math.max(slot.maxEnergy, 1)) * 100)}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* HP 条 */}
        <div className="bg-white rounded-lg p-2 mb-2 border border-gray-100">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-gray-600">HP</span>
            <span className="text-gray-600">{pet.currentHp} / {pet.maxHp}</span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${hpColor}`}
              style={{ width: `${hpRatio * 100}%` }}
            />
          </div>
        </div>

        {/* 面板值 */}
        {showStats && (
          <StatsDisplay pet={pet} side={side} />
        )}

        {/* Buff 图标 */}
        {showBuffs && pet.buffs.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {pet.buffs.map(buff => (
              <span
                key={buff.type}
                className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                  buff.type.includes('Down')
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-blue-50 text-blue-600'
                }`}
                title={`${buff.type} Lv.${buff.stages}`}
              >
                {buff.type} Lv.{buff.stages}
              </span>
            ))}
          </div>
        )}

        {/* 负面状态（Mark） */}
        {pet.marks.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {pet.marks.map(mark => (
              <span
                key={mark.type}
                className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-orange-50 text-orange-600"
                title={`${mark.type} ×${mark.stacks}`}
              >
                {mark.type} ×{mark.stacks}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** 面板值显示（己方固定值，敌方范围） */
function StatsDisplay({ pet, side }: { pet: BattlePet; side: 'my' | 'enemy' }) {
  const statRange = useMemo(() => {
    if (side === 'my') return null
    return calcAllStatsRange(pet.baseStats)
  }, [pet.baseStats, side])

  const statEntries: [string, keyof typeof pet.computedStats][] = [
    ['物攻', 'physicalAttack'],
    ['魔攻', 'magicAttack'],
    ['物防', 'physicalDefense'],
    ['魔防', 'magicDefense'],
    ['速度', 'speed'],
  ]

  return (
    <div className="bg-white rounded-lg p-2 grid grid-cols-3 gap-x-3 gap-y-1 text-xs border border-gray-100">
      {statEntries.map(([label, key]) => {
        const fixedVal = pet.computedStats[key]
        const range = statRange?.[key]
        return (
          <div key={label} className="flex justify-between">
            <span className="text-gray-500">{label}</span>
            {side === 'enemy' && range ? (
              <span className="font-medium text-gray-800" title="性格+个体值全范围">
                {range.min}~{range.max}
              </span>
            ) : (
              <span className="font-medium text-gray-800">{fixedVal}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
