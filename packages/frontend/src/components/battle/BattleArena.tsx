import { useMemo } from 'react'
import { useBattleStore } from '@/store/battleStore'
import { useDexStore } from '@/store/dexStore'
import type { BattlePet, SpeedResult } from '@rocopvp/shared'
import { judgeSpeed } from '@rocopvp/shared'
import BattlePetCard from './BattlePetCard'
import WeaknessTags from './WeaknessTags'
import SkillsWithDamage from './SkillsWithDamage'
import BuffPanel from './buffs/BuffPanel'
import MarkPanel from './marks/MarkPanel'

interface BattleArenaProps {
  side: 'my' | 'enemy'
  pet: BattlePet | null
  opponent: BattlePet | null
  speedResult?: SpeedResult | null
  selectedSkillIndex: number | null
  onSelectSkill: (index: number | null) => void
  onOpenEnemySkillModal?: () => void
}

export default function BattleArena({
  side, pet, opponent, speedResult, selectedSkillIndex, onSelectSkill, onOpenEnemySkillModal,
}: BattleArenaProps) {
  const { addBuff, removeBuff, addMark, removeMark } = useBattleStore()
  const pets = useDexStore(s => s.pets)

  const panelClass = side === 'my'
    ? 'border-blue-300 bg-blue-50/30'
    : 'border-red-300 bg-red-50/30'

  const titleColor = side === 'my' ? 'text-blue-700' : 'text-red-700'
  const label = side === 'my' ? '我方' : '敌方'

  // 该精灵的全部可用技能（用于更换）
  const availableSkillNames = useMemo(() => {
    if (!pet) return []
    const petData = pets.find(p => p.id === pet.petId)
    if (!petData) return []
    return [...new Set([...petData.skills.map(s => s.name), ...petData.bloodlineSkills])]
  }, [pet, pets])

  if (!pet) {
    return (
      <div className={`rounded-2xl border-2 p-4 ${panelClass}`}>
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">请从团队中选择出战精灵</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-2xl border-2 p-4 ${panelClass}`}>
      <h3 className={`font-bold mb-3 ${titleColor}`}>
        {pet.name}（{label}）
      </h3>

      <div className="space-y-3">
        {/* 精灵信息卡片 */}
        <BattlePetCard pet={pet} side={side} />

        {/* 速度判定面板 */}
        {opponent && (
          <SpeedJudgePanel
            pet={pet}
            opponent={opponent}
            result={speedResult}
            side={side}
          />
        )}

        {/* 弱点分析 */}
        <WeaknessTags pet={pet} opponent={opponent} />

        {/* 技能栏（带实时伤害） */}
        <SkillsWithDamage
          pet={pet}
          opponent={opponent}
          side={side}
          selectedSkillIndex={selectedSkillIndex}
          onSelectSkill={onSelectSkill}
          onOpenEnemySkillModal={onOpenEnemySkillModal}
          availableSkillNames={availableSkillNames}
        />

        {/* 增益/减益面板（属于该精灵，双方各自独立） */}
        <BuffPanel
          side={side}
          buffs={pet.buffs}
          onAddBuff={(b) => addBuff(side, b)}
          onRemoveBuff={(t) => removeBuff(side, t)}
        />

        {/* 印记/状态面板（双方各自独立） */}
        <MarkPanel
          side={side}
          marks={pet.marks}
          onAddMark={(m) => addMark(side, m)}
          onRemoveMark={(t) => removeMark(side, t)}
        />
      </div>
    </div>
  )
}

// ========== 速度判定面板 ==========

interface SpeedJudgePanelProps {
  pet: BattlePet
  opponent: BattlePet
  result?: SpeedResult | null
  side: 'my' | 'enemy'
}

function SpeedJudgePanel({ pet, opponent, result, side }: SpeedJudgePanelProps) {
  const mySpeed = pet.computedStats.speed
  const opSpeed = opponent.computedStats.speed

  let judgeResult: SpeedResult | null = result || null
  if (!judgeResult) {
    try {
      judgeResult = judgeSpeed(mySpeed, opSpeed)
    } catch {
      judgeResult = null
    }
  }

  const myFirst = judgeResult
    ? side === 'my' ? judgeResult.myFirst === true : judgeResult.myFirst === false
    : null

  return (
    <div className="bg-white rounded-lg p-2 border border-gray-100 text-xs">
      <div className="font-medium text-gray-600 mb-1">速度判定</div>
      <div className="flex items-center justify-between">
        <span className={myFirst === true ? 'font-bold text-green-600' : myFirst === false ? 'text-gray-400' : 'text-gray-600'}>
          {pet.name}：{mySpeed}
        </span>
        <span className="text-gray-400">vs</span>
        <span className={myFirst === false ? 'font-bold text-green-600' : myFirst === true ? 'text-gray-400' : 'text-gray-600'}>
          {opponent.name}：{opSpeed}
        </span>
      </div>
      {judgeResult && (
        <div className="mt-1 text-center">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
            myFirst ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-500'
          }`}>
            {myFirst ? '🏃 我方先手' : '⏳ 对方先手'}
            {judgeResult.reason && (
              <span className="ml-1 text-gray-400">（{judgeResult.reason}）</span>
            )}
          </span>
        </div>
      )}
    </div>
  )
}
