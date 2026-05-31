/**
 * TeamAnalysisPanel.tsx
 * 阵容分析面板
 * - 技能打击面：队伍技能覆盖了哪些属性（X/18）
 * - 队伍弱点：队伍中有多少精灵被某属性克制（X/18）
 * 可展开/折叠查看详细分布
 */
import { useState, useMemo } from 'react'
import { useDexStore } from '@/store/dexStore'
import type { PlayerPetConfig, EnemyPetConfig } from '@/store/battleStore'
import type { AttributeKey } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS } from '@rocopvp/shared'

interface TeamAnalysisPanelProps {
  side: 'my' | 'enemy'
  pets: (PlayerPetConfig | EnemyPetConfig)[]
  skillMap: Map<string, string> | Map<string, import('@rocopvp/shared').Skill>
}

export default function TeamAnalysisPanel({ side, pets, skillMap }: TeamAnalysisPanelProps) {
  const [expanded, setExpanded] = useState(false)
  const { attributes } = useDexStore()

  // 收集队伍所有技能属性（打击面）
  const skillCoverage = useMemo(() => {
    const coveredAttrs = new Set<string>()
    for (const pet of pets) {
      const skillNames = 'selectedSkills' in pet
        ? pet.selectedSkills
        : [...pet.knownSkills, ...pet.inferredSkills]
      for (const name of skillNames) {
        const sk = skillMap.get(name) as { attribute?: string } | undefined
        if (sk && sk.attribute && sk.attribute !== 'normal') {
          coveredAttrs.add(sk.attribute)
        } else if (sk && sk.attribute === 'normal') {
          coveredAttrs.add('normal')
        }
      }
    }
    return coveredAttrs
  }, [pets, skillMap])

  // 收集队伍弱点（被哪些属性克制）
  // key = 攻击属性，value = 有多少精灵被克制（效果x2以上）
  const weaknessMap = useMemo(() => {
    const result: Record<string, number> = {}
    if (!attributes || attributes.length === 0) return result

    for (const attr of attributes) {
      let count = 0
      for (const pet of pets) {
        // pet.pet.attributes = 该精灵的属性类型
        const petAttrs: string[] = pet.pet?.attributes || []
        // 计算 attr 攻击这个精灵的倍率
        const offenseRules = (attr as { offense?: Record<string, string[]> }).offense || {}
        let effectiveness = 1
        for (const [mult, targets] of Object.entries(offenseRules)) {
          for (const petAttr of petAttrs) {
            if (targets.includes(petAttr)) {
              effectiveness *= parseFloat(mult)
            }
          }
        }
        if (effectiveness >= 2) count++
      }
      if (count > 0) result[attr.key] = count
    }
    return result
  }, [pets, attributes])

  const totalAttrs = 18
  const coveredCount = skillCoverage.size
  const weakAttrs = Object.keys(weaknessMap).length

  const borderColor = side === 'my' ? 'border-blue-200' : 'border-red-200'
  const headerColor = side === 'my' ? 'text-blue-700' : 'text-red-700'
  const bgColor = side === 'my' ? 'bg-blue-50/50' : 'bg-red-50/50'

  if (pets.length === 0) return null

  return (
    <div className={`rounded-xl border ${borderColor} ${bgColor} p-3 text-xs`}>
      {/* 摘要行 */}
      <div className="flex items-center justify-between">
        <div className={`font-medium ${headerColor}`}>阵容分析</div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-400 hover:text-gray-600 text-xs"
        >
          {expanded ? '折叠' : '展开'}
        </button>
      </div>

      {/* 核心指标 */}
      <div className="grid grid-cols-2 gap-2 mt-2">
        <AnalysisStat
          label="技能打击面"
          value={coveredCount}
          total={totalAttrs}
          color="text-blue-600"
        />
        <AnalysisStat
          label="队伍弱点"
          value={weakAttrs}
          total={totalAttrs}
          color="text-red-600"
        />
      </div>

      {/* 展开详情 */}
      {expanded && (
        <div className="mt-3 space-y-3 border-t border-gray-200/60 pt-3">
          {/* 技能打击面详情 */}
          <div>
            <div className="text-[10px] text-gray-500 mb-1.5 font-medium">技能覆盖属性</div>
            <div className="flex flex-wrap gap-1">
              {attributes.map(attr => {
                const covered = skillCoverage.has(attr.key)
                return (
                  <span
                    key={attr.key}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      covered ? 'text-white opacity-95' : 'bg-gray-100 text-gray-300'
                    }`}
                    style={covered ? { backgroundColor: (ATTRIBUTE_COLORS as Record<string, { color?: string }>)[attr.key]?.color || '#999' } : undefined}
                  >
                    {(ATTRIBUTE_NAMES as Record<string, string>)[attr.key] || attr.nameZh || attr.key}
                  </span>
                )
              })}
            </div>
          </div>

          {/* 弱点详情 */}
          {weakAttrs > 0 && (
            <div>
              <div className="text-[10px] text-gray-500 mb-1.5 font-medium">被克制弱点</div>
              <div className="flex flex-wrap gap-1">
                {attributes
                  .filter(attr => weaknessMap[attr.key])
                  .map(attr => (
                    <span
                      key={attr.key}
                      className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white opacity-90"
                      style={{ backgroundColor: (ATTRIBUTE_COLORS as Record<string, { color?: string }>)[attr.key]?.color || '#999' }}
                    >
                      {(ATTRIBUTE_NAMES as Record<string, string>)[attr.key] || attr.nameZh || attr.key}
                      {weaknessMap[attr.key] > 1 && (
                        <span className="ml-0.5 opacity-80">×{weaknessMap[attr.key]}</span>
                      )}
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function AnalysisStat({
  label, value, total, color,
}: {
  label: string
  value: number
  total: number
  color: string
}) {
  const pct = Math.round((value / total) * 100)
  return (
    <div className="bg-white rounded-lg p-2 border border-gray-100">
      <div className="text-[10px] text-gray-400">{label}</div>
      <div className={`text-sm font-bold ${color}`}>
        {value}<span className="text-[10px] text-gray-400 font-normal">/{total}</span>
      </div>
      <div className="mt-1 bg-gray-100 rounded-full h-1">
        <div
          className="h-1 rounded-full bg-current transition-all"
          style={{ width: `${pct}%`, color: 'inherit' }}
        />
      </div>
    </div>
  )
}
