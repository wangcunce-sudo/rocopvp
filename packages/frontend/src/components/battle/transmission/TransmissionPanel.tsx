import { useState } from 'react'
import type { BattlePet, Skill } from '@rocopvp/shared'
import { resolveTransmission, resolveMarks, resolveRoundEnd } from '@rocopvp/shared'

interface TransmissionPanelProps {
  myPet: BattlePet | null
  enemyPet: BattlePet | null
  onMySkillTransmissionChange: (index: number, layers: number) => void
  onNextRound: () => void
  round: number
}

export default function TransmissionPanel({
  myPet, enemyPet, onMySkillTransmissionChange, onNextRound, round,
}: TransmissionPanelProps) {
  const [log, setLog] = useState<string[]>([])
  const [showDetail, setShowDetail] = useState(false)

  /** 手动触发传动结算 */
  const handleResolveTransmission = () => {
    if (!myPet) return
    const slots = [...myPet.skills]
    const result = resolveTransmission(slots)
    setLog(prev => [...prev, `[回合${round}] ${result.description}`])
  }

  /** 回合结束结算（传动 + 印记 + 特性） */
  const handleResolveRoundEnd = () => {
    if (!myPet || !enemyPet) return
    const logs = resolveRoundEnd(myPet, enemyPet)
    const fullLogs = logs.length > 0
      ? logs.map(l => `[回合${round}结束] ${l}`)
      : [`[回合${round}结束] 无特殊结算`]
    setLog(prev => [...prev, ...fullLogs])
    onNextRound()
  }

  const mySlots = myPet?.skills || []

  return (
    <div className="bg-white rounded-lg p-2 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-600">⚡ 传动 & 回合结算</span>
        <button
          onClick={() => setShowDetail(!showDetail)}
          className="text-[10px] text-gray-400 hover:text-gray-600"
        >
          {showDetail ? '收起' : '详情'}
        </button>
      </div>

      {/* 我方技能传动层数设置 */}
      <div>
        <div className="text-[10px] text-gray-400 mb-1">我方技能传动层数</div>
        <div className="space-y-1">
          {mySlots.map((slot, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className="w-12 truncate text-gray-600">{slot.skill.name}</span>
              <input
                type="range"
                min={0}
                max={6}
                value={slot.transmissionLayers}
                onChange={e => onMySkillTransmissionChange(i, Number(e.target.value))}
                className="flex-1 h-1.5 accent-purple-400"
              />
              <span className="w-4 text-right text-gray-400">{slot.transmissionLayers}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-2">
        <button
          onClick={handleResolveTransmission}
          disabled={!myPet || mySlots.every(s => s.transmissionLayers <= 0)}
          className="flex-1 py-1 rounded text-xs font-medium bg-purple-100 text-purple-600 hover:bg-purple-200 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
        >
          ⚡ 传动结算
        </button>
        <button
          onClick={handleResolveRoundEnd}
          disabled={!myPet || !enemyPet}
          className="flex-1 py-1 rounded text-xs font-medium bg-green-100 text-green-600 hover:bg-green-200 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
        >
          ▶ 回合结束
        </button>
      </div>

      {/* 结算日志 */}
      {log.length > 0 && (
        <div className="max-h-32 overflow-y-auto space-y-0.5">
          {log.map((entry, i) => (
            <div key={i} className="text-[10px] text-gray-500 font-mono">{entry}</div>
          ))}
        </div>
      )}

      {/* 传动规则说明 */}
      {showDetail && (
        <div className="text-[10px] text-gray-400 bg-gray-50 rounded p-2 space-y-0.5">
          <p>⚡ <strong>传动规则</strong>：</p>
          <p>技能上标注传动层数，每回合消耗 1 层，触发时该技能及右侧所有技能向右侧整体移动一格。</p>
          <p>最右侧技能移到聚能位（不占技能栏）。主轴空出后，下次行动从该位开始。</p>
          <p className="mt-1">🌿 <strong>印记结算</strong>：光合印记每层回合结束回 5 能量。</p>
        </div>
      )}
    </div>
  )
}
