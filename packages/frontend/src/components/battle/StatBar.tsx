import type { PetStats } from '@rocopvp/shared'

const STAT_CONFIG: { key: keyof PetStats; label: string; color: string; max: number }[] = [
  { key: 'health', label: 'HP', color: '#f59e0b', max: 160 },
  { key: 'physicalAttack', label: '物攻', color: '#ef4444', max: 160 },
  { key: 'magicAttack', label: '魔攻', color: '#3b82f6', max: 160 },
  { key: 'physicalDefense', label: '物防', color: '#22c55e', max: 160 },
  { key: 'magicDefense', label: '魔防', color: '#a855f7', max: 160 },
  { key: 'speed', label: '速度', color: '#eab308', max: 160 },
]

interface StatBarProps {
  stats: PetStats
  label?: string
}

export default function StatBar({ stats, label }: StatBarProps) {
  return (
    <div className="space-y-1">
      {label && (
        <div className="text-sm font-bold text-gray-700 mb-1">{label}</div>
      )}
      {STAT_CONFIG.map(({ key, label: name, color, max }) => {
        const value = stats[key] as number
        const pct = Math.min((value / max) * 100, 100)
        return (
          <div key={key} className="flex items-center gap-2 text-xs">
            <span className="w-8 text-right font-medium text-gray-600">{name}</span>
            <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>
            <span className="w-8 text-right tabular-nums text-gray-500">{value}</span>
          </div>
        )
      })}
      <div className="flex items-center gap-2 text-xs pt-1 border-t border-gray-100">
        <span className="w-8 text-right font-medium text-gray-600">总和</span>
        <div className="flex-1" />
        <span className="w-8 text-right tabular-nums font-bold text-gray-700">
          {stats.baseStats}
        </span>
      </div>
    </div>
  )
}
