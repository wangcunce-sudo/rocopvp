import { useMemo, useState } from 'react'
import type { BattlePet, Skill, DamageResult } from '@rocopvp/shared'
import { calcDamageFromBattle, getTypeMultiplier, ATTRIBUTE_COLORS, ATTRIBUTE_NAMES } from '@rocopvp/shared'
import type { AttributeKey } from '@rocopvp/shared'
import { useDexStore } from '@/store/dexStore'
import { useBattleStore } from '@/store/battleStore'
interface SkillButtonWithDamageProps {
  skill: Skill
  damage: DamageResult | null
  typeEffectiveness: number
  currentEnergy: number
  maxEnergy: number
  isDefault?: boolean
  selected?: boolean
  onClick?: () => void
}

function SkillButtonWithDamage({
  skill, damage, typeEffectiveness, currentEnergy, maxEnergy,
  isDefault = false, selected = false, onClick,
}: SkillButtonWithDamageProps) {
  const energyRatio = maxEnergy > 0 ? (currentEnergy / maxEnergy) * 100 : 0
  const attrColor = ATTRIBUTE_COLORS[skill.attribute as AttributeKey]?.color || '#999'

  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col gap-0.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all w-full text-left ${
        selected
          ? 'ring-2 ring-blue-400 shadow-md scale-[1.02] bg-blue-50'
          : isDefault
            ? 'bg-gray-50 border border-dashed border-gray-200'
            : 'bg-white border border-gray-100 hover:border-gray-200 hover:bg-gray-50'
      }`}
    >
      {/* 第一行：属性色块 + 技能名 + 伤害 */}
      <div className="flex items-center gap-1.5">
        <span
          className="w-4 h-4 rounded flex items-center justify-center text-white text-[10px] font-bold shrink-0"
          style={{ backgroundColor: attrColor }}
        >
          {skill.attribute === 'normal' ? '普' : ATTRIBUTE_NAMES[skill.attribute as AttributeKey]?.charAt(0) || '?'}
        </span>
        <span className="flex-1 font-semibold truncate">{skill.name}</span>
        {damage ? (
          <span className={`font-bold shrink-0 ${
            typeEffectiveness >= 2 ? 'text-red-500' :
            typeEffectiveness < 1 ? 'text-green-500' : 'text-gray-700'
          }`}>
            {Math.floor(damage.finalDamage)}
            {typeEffectiveness >= 2 && <span className="text-[9px] ml-0.5">×2</span>}
          </span>
        ) : (
          <span className="text-gray-300 shrink-0 text-[10px]">
            {skill.power > 0 ? skill.power : '—'}
          </span>
        )}
      </div>

      {/* 第二行：能量数字 + 效果描述 */}
      <div className="flex items-start gap-1.5 pl-5">
        {/* 能量数字：当前/最大 */}
        {!isDefault && (
          <span
            className="shrink-0 text-[10px] font-mono px-1 rounded"
            style={{
              backgroundColor: `${attrColor}22`,
              color: attrColor,
            }}
          >
            {currentEnergy}/{maxEnergy}E
          </span>
        )}
        {/* 技能描述（直接内联展示） */}
        {skill.effect ? (
          <span className="text-[10px] text-gray-500 leading-relaxed line-clamp-2 flex-1">
            {skill.effect}
          </span>
        ) : (
          <span className="text-[10px] text-gray-300">
            {skill.category}{skill.power > 0 ? ` 威力${skill.power}` : ''}
          </span>
        )}
      </div>

      {/* 底部能量进度条（细线装饰） */}
      {!isDefault && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(100, energyRatio)}%`,
              backgroundColor: attrColor,
              opacity: 0.6,
            }}
          />
        </div>
      )}
    </button>
  )
}

interface SkillsWithDamageProps {
  pet: BattlePet
  opponent: BattlePet | null
  side: 'my' | 'enemy'
  selectedSkillIndex: number | null
  onSelectSkill: (index: number | null) => void
  onOpenEnemySkillModal?: () => void
  /** 该精灵可用的全部技能名（从 Pet.skills + bloodlineSkills 获取） */
  availableSkillNames?: string[]
}

export default function SkillsWithDamage({
  pet, opponent, side, selectedSkillIndex, onSelectSkill, onOpenEnemySkillModal,
  availableSkillNames,
}: SkillsWithDamageProps) {
  const typeChart = useDexStore(s => s.attributes)
  const skillMap = useDexStore(s => s.skillMap)
  const gatherEnergy = () => useBattleStore.getState().gatherEnergy(side)

  // 技能更换弹窗
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null)

  // 技能点击：点选/取消（只保留选中索引，不再需要独立描述 state）
  const handleSkillClick = (index: number) => {
    if (selectedSkillIndex === index) {
      onSelectSkill(null)
    } else {
      onSelectSkill(index)
    }
  }

  // 实时计算伤害
  const skillDamageList = useMemo(() => {
    if (!opponent || !typeChart || typeChart.length === 0) {
      return pet.skills.map(slot => ({
        skill: slot.skill,
        damage: null as DamageResult | null,
        typeEffectiveness: 1,
        currentEnergy: slot.currentEnergy,
        maxEnergy: slot.maxEnergy,
      }))
    }

    return pet.skills.map(slot => {
      const damage = calcDamageFromBattle(
        slot.skill,
        pet,
        opponent,
        pet.buffs,
        opponent.buffs,
        typeChart as any,
      )
      const typeEffectiveness = getTypeMultiplier(
        slot.skill.attribute as AttributeKey,
        opponent.attributes,
        typeChart as any,
      )
      return {
        skill: slot.skill,
        damage,
        typeEffectiveness,
        currentEnergy: slot.currentEnergy,
        maxEnergy: slot.maxEnergy,
      }
    })
  }, [pet, opponent, pet.buffs, opponent?.buffs, typeChart])

  return (
    <div className="bg-white rounded-lg p-2 border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-600">技能栏</span>
        {side === 'enemy' && (
          <button
            className="text-xs text-blue-500 hover:underline"
            onClick={onOpenEnemySkillModal}
          >
            确认敌方技能
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {skillDamageList.map(({ skill, damage, typeEffectiveness, currentEnergy, maxEnergy }, idx) => (
          <div key={skill.name} className="relative group">
            <SkillButtonWithDamage
              skill={skill}
              damage={damage}
              typeEffectiveness={typeEffectiveness}
              currentEnergy={currentEnergy}
              maxEnergy={maxEnergy}
              selected={selectedSkillIndex === idx}
              onClick={() => handleSkillClick(idx)}
            />
            {/* 更换技能按钮（hover 显示） */}
            {availableSkillNames && availableSkillNames.length > 0 && (
              <button
                className="absolute top-0 right-0 w-4 h-4 rounded-bl bg-gray-200 text-gray-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[8px] hover:bg-gray-300 z-10"
                title="更换技能"
                onClick={(e) => { e.stopPropagation(); setReplaceIndex(idx) }}
              >
                ✎
              </button>
            )}
          </div>
        ))}
      </div>

      {/* 技能更换弹窗 */}
      {replaceIndex !== null && (
        <SkillReplacePicker
          currentSkillName={pet.skills[replaceIndex]?.skill.name || ''}
          availableSkillNames={availableSkillNames || []}
          skillMap={skillMap}
          onSelect={(name) => {
            const store = useBattleStore.getState()
            if (side === 'my') {
              store.replaceMySkill(replaceIndex, name)
            } else {
              store.replaceEnemySkill(replaceIndex, name)
            }
            setReplaceIndex(null)
          }}
          onClose={() => setReplaceIndex(null)}
        />
      )}

      {/* 聚能按钮 */}
      <div className="mt-2 border-t border-dashed border-gray-200 pt-2">
        <button
          onClick={gatherEnergy}
          className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all
            bg-gray-50 border border-dashed border-gray-200 hover:bg-gray-100"
        >
          <span className="w-4 h-4 rounded flex items-center justify-center text-white text-[10px] font-bold shrink-0 bg-gray-400">
            聚
          </span>
          <span className="flex-1 text-left">聚能</span>
          <span className="text-[10px] text-gray-400">+5 E</span>
        </button>
      </div>
    </div>
  )
}

export { SkillButtonWithDamage }

/** 技能更换选择弹窗 */
function SkillReplacePicker({
  currentSkillName,
  availableSkillNames,
  skillMap,
  onSelect,
  onClose,
}: {
  currentSkillName: string
  availableSkillNames: string[]
  skillMap: Map<string, Skill>
  onSelect: (name: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const filtered = query
    ? availableSkillNames.filter(n => n.includes(query))
    : availableSkillNames

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-80 max-h-[60vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-3 border-b border-gray-100">
          <h3 className="font-bold text-sm">更换技能</h3>
          <p className="text-xs text-gray-400 mt-1">当前: {currentSkillName}</p>
        </div>
        <div className="p-2 border-b border-gray-100">
          <input
            type="text"
            placeholder="搜索技能..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full px-2 py-1 border border-gray-200 rounded-lg text-sm outline-none"
            autoFocus
          />
        </div>
        <div className="max-h-64 overflow-y-auto p-2 space-y-1">
          {filtered.map(name => {
            const sk = skillMap.get(name)
            const isCurrent = name === currentSkillName
            return (
              <button
                key={name}
                disabled={isCurrent}
                onClick={() => onSelect(name)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                  isCurrent
                    ? 'bg-gray-50 border border-gray-200 text-gray-300 cursor-not-allowed'
                    : 'hover:bg-blue-50 border border-transparent'
                }`}
              >
                <span
                  className="w-3 h-3 rounded flex items-center justify-center text-white text-[8px] font-bold shrink-0"
                  style={{ backgroundColor: sk ? (ATTRIBUTE_COLORS[sk.attribute as AttributeKey]?.color || '#999') : '#ccc' }}
                >
                  {sk ? (ATTRIBUTE_NAMES[sk.attribute as AttributeKey]?.charAt(0) || '') : ''}
                </span>
                <span className="flex-1 font-medium">{name}</span>
                {sk && <span className="text-gray-400">{sk.category} {sk.power > 0 ? sk.power : ''} E{sk.energy}</span>}
                {isCurrent && <span className="text-[10px] text-gray-300">当前</span>}
              </button>
            )
          })}
        </div>
        <div className="p-2 border-t border-gray-100">
          <button onClick={onClose} className="w-full py-1.5 rounded-lg bg-gray-100 text-sm text-gray-600 hover:bg-gray-200">
            取消
          </button>
        </div>
      </div>
    </div>
  )
}
