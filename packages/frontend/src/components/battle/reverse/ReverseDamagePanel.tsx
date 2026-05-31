import { useState, useMemo } from 'react'
import type { BattlePet, Skill, DamageResult } from '@rocopvp/shared'
import { reverseCalcDamage, reverseCalcSpeed } from '@rocopvp/shared'

interface ReverseDamagePanelProps {
  myPet: BattlePet | null
  enemyPet: BattlePet | null
  selectedSkillName: string | null
  onReverseResult: (result: string) => void
}

export default function ReverseDamagePanel({
  myPet, enemyPet, selectedSkillName, onReverseResult,
}: ReverseDamagePanelProps) {
  const [actualDamage, setActualDamage] = useState('')
  const [reverseResult, setReverseResult] = useState<ReturnType<typeof reverseCalcDamage> | null>(null)
  const [speedResult, setSpeedResult] = useState<ReturnType<typeof reverseCalcSpeed> | null>(null)
  const [whoIsFaster, setWhoIsFaster] = useState<'enemy' | 'me' | 'unknown'>('unknown')
  const [showDetail, setShowDetail] = useState(false)

  const selectedSkill = useMemo(() => {
    if (!selectedSkillName || !myPet) return null
    return myPet.skills.find(s => s.skill.name === selectedSkillName)?.skill || null
  }, [selectedSkillName, myPet])

  /** 伤害反推 */
  const handleReverseDamage = () => {
    if (!myPet || !enemyPet || !selectedSkill || !actualDamage) return
    const dmg = Number(actualDamage)
    if (isNaN(dmg) || dmg <= 0) return

    const result = reverseCalcDamage(myPet, enemyPet, selectedSkill, dmg)
    setReverseResult(result)
    onReverseResult(result.reasoning)
  }

  /** 速度反推 */
  const handleReverseSpeed = () => {
    if (!enemyPet || whoIsFaster === 'unknown') return
    const mySpeed = myPet?.computedStats.speed || 0
    const result = reverseCalcSpeed(mySpeed, enemyPet, whoIsFaster)
    setSpeedResult(result)
  }

  return (
    <div className="bg-white rounded-lg p-2 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-600">🔍 伤害/速度反推</span>
        <button
          onClick={() => setShowDetail(!showDetail)}
          className="text-[10px] text-gray-400 hover:text-gray-600"
        >
          {showDetail ? '收起' : '说明'}
        </button>
      </div>

      {/* 说明 */}
      {showDetail && (
        <div className="text-[10px] text-gray-400 bg-gray-50 rounded p-2 space-y-0.5">
          <p>🔍 <strong>伤害反推</strong>：输入实际造成的伤害，反推对方防御种族值/个体值/性格。</p>
          <p>🔍 <strong>速度反推</strong>：根据谁先手，反推对方速度个体值区间。</p>
          <p className="text-orange-400">注意：反推结果仅供参考，实际游戏有随机浮动。</p>
        </div>
      )}

      {/* 伤害反推区 */}
      <div className="border border-gray-100 rounded p-2 space-y-1">
        <div className="text-[10px] text-gray-500 font-medium">伤害反推（推测对方防御配置）</div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="输入实际伤害值..."
            value={actualDamage}
            onChange={e => setActualDamage(e.target.value)}
            className="flex-1 px-2 py-1 border border-gray-200 rounded text-xs outline-none"
          />
          <button
            onClick={handleReverseDamage}
            disabled={!myPet || !enemyPet || !selectedSkill || !actualDamage}
            className="px-3 py-1 rounded bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400"
          >
            反推
          </button>
        </div>

        {reverseResult && (
          <div className="text-[10px] space-y-0.5 bg-blue-50 rounded p-1.5">
            <div className="text-blue-600 font-medium">
              推测对方{selectedSkill?.category === '物攻' ? '物防' : '魔防'}面板 ≈ {reverseResult.enemyDefenseStat}
            </div>
            {reverseResult.possibleIvs.physicalDefense && (
              <div className="text-gray-500">
                可能个体值（物防）：[{reverseResult.possibleIvs.physicalDefense.join(', ')}]
              </div>
            )}
            {reverseResult.possibleIvs.magicDefense && (
              <div className="text-gray-500">
                可能个体值（魔防）：[{reverseResult.possibleIvs.magicDefense.join(', ')}]
              </div>
            )}
            {!reverseResult.success && (
              <div className="text-orange-500">⚠️ 无法精确反推，可能对方有防御强化或减伤buff</div>
            )}
          </div>
        )}
      </div>

      {/* 速度反推区 */}
      <div className="border border-gray-100 rounded p-2 space-y-1">
        <div className="text-[10px] text-gray-500 font-medium">速度反推（推测对方速度配置）</div>
        <div className="flex items-center gap-1 text-[10px]">
          <span className="text-gray-400">谁先手？</span>
          {(['enemy', 'me', 'unknown'] as const).map(opt => (
            <button
              key={opt}
              onClick={() => setWhoIsFaster(opt)}
              className={`px-2 py-0.5 rounded ${
                whoIsFaster === opt
                  ? 'bg-cyan-500 text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {opt === 'enemy' ? '对方快' : opt === 'me' ? '我方快' : '未知'}
            </button>
          ))}
        </div>
        <button
          onClick={handleReverseSpeed}
          disabled={!enemyPet || whoIsFaster === 'unknown'}
          className="w-full py-1 rounded bg-cyan-500 text-white text-xs font-medium hover:bg-cyan-600 disabled:bg-gray-200 disabled:text-gray-400"
        >
          反推速度
        </button>
        {speedResult && (
          <div className="text-[10px] bg-cyan-50 rounded p-1.5 space-y-0.5">
            <div className="text-cyan-600 font-medium">
              可能速度个体值区间：[{speedResult.possibleIvs.join(', ')}]
            </div>
            <div className="text-gray-500">对方速度种族值：{enemyPet?.baseStats.speed}</div>
          </div>
        )}
      </div>
    </div>
  )
}
