import { useState } from 'react'
import type { Pet, Skill, AttributeKey, IndividualValues, NatureKey } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS, getPetImagePath, calcAllStats } from '@rocopvp/shared'
import type { PlayerPetConfig, EnemyPetConfig } from '../../store/battleStore'

const ALL_ATTRIBUTES: AttributeKey[] = [
  'normal', 'light', 'fire', 'water', 'ice', 'grass',
  'ground', 'electric', 'poison', 'bug', 'fighting', 'wing',
  'cute', 'ghost', 'demon', 'mechanical', 'fantasy', 'dragon',
]

interface PetSelectorModalProps {
  side: 'my' | 'enemy'
  pets: Pet[]
  skillMap: Map<string, Skill>
  onSelect: (config: PlayerPetConfig) => void
  onClose: () => void
}

export default function PetSelectorModal({
  side, pets, skillMap, onSelect, onClose,
}: PetSelectorModalProps) {
  const [query, setQuery] = useState('')
  const [attrFilter, setAttrFilter] = useState<AttributeKey | ''>('')
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [level, setLevel] = useState(60)
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [displayCount, setDisplayCount] = useState(60)

  const filtered = (() => {
    let result = pets
    if (attrFilter) {
      result = result.filter(p => p.attributes?.includes(attrFilter) ?? false)
    }
    if (query) {
      const q = query.toLowerCase()
      result = result.filter(p => {
        const name = p.nameZh || ''
        const key = p.key || ''
        return name.toLowerCase().includes(q) ||
          key.toLowerCase().includes(q) ||
          String(p.id).includes(q)
      })
    }
    return result
  })()

  const visiblePets = filtered.slice(0, displayCount)

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) {
      if (displayCount < filtered.length) {
        setDisplayCount(prev => Math.min(prev + 40, filtered.length))
      }
    }
  }

  const handleConfirm = () => {
    if (!selectedPet) { console.warn('[PetSelectorModal] No pet selected'); return }
    if (selectedSkills.length === 0) { console.warn('[PetSelectorModal] No skills selected'); return }
    console.log('[PetSelectorModal] Confirming pet:', selectedPet.nameZh, 'selectedSkills:', selectedSkills)
    const ivs = { health: 10, physicalAttack: 10, magicAttack: 10, physicalDefense: 10, magicDefense: 10, speed: 10 }
    try {
      onSelect({
        pet: selectedPet,
        level,
        nature: 'hardy' as NatureKey,
        ivs: ivs as IndividualValues,
        selectedSkills,
        bloodline: null,
      } as PlayerPetConfig)
      console.log('[PetSelectorModal] onSelect called successfully')
    } catch (err) {
      console.error('[PetSelectorModal] onSelect threw error:', err)
    }
  }

  const toggleSkill = (name: string) => {
    setSelectedSkills(prev =>
      prev.includes(name)
        ? prev.filter(s => s !== name)
        : prev.length < 4 ? [...prev, name] : prev
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[700px] max-h-[80vh] overflow-hidden flex" onClick={e => e.stopPropagation()}>
        {/* 左侧：精灵列表 */}
        <div className="w-72 border-r border-gray-100 flex flex-col">
          {/* 搜索 */}
          <input
            type="text"
            placeholder="搜索精灵..."
            value={query}
            onChange={e => { setQuery(e.target.value); setDisplayCount(60) }}
            className="p-2 border-b border-gray-100 text-sm outline-none"
            autoFocus
          />
          {/* 属性筛选 */}
          <div className="p-2 border-b border-gray-100 flex flex-wrap gap-1">
            <button
              onClick={() => { setAttrFilter(''); setDisplayCount(60) }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors ${
                !attrFilter ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {ALL_ATTRIBUTES.map(attr => (
              <button
                key={attr}
                onClick={() => { setAttrFilter(attr === attrFilter ? '' as AttributeKey | '' : attr); setDisplayCount(60) }}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors"
                style={{
                  backgroundColor: attrFilter === attr ? (ATTRIBUTE_COLORS[attr]?.color || '#666') : (ATTRIBUTE_COLORS[attr]?.bg || '#f3f4f6'),
                  color: attrFilter === attr ? '#fff' : (ATTRIBUTE_COLORS[attr]?.text || '#666'),
                }}
              >
                {ATTRIBUTE_NAMES[attr]}
              </button>
            ))}
          </div>
          {/* 精灵数量 */}
          <div className="px-3 py-1 text-[10px] text-gray-400 border-b border-gray-100">
            共 {filtered.length} 只{displayCount < filtered.length ? `（已加载 ${displayCount}）` : ''}
          </div>
          <div className="flex-1 overflow-y-auto" onScroll={handleScroll}>
            {visiblePets.map(pet => (
              <button
                key={pet.id}
                onClick={() => { setSelectedPet(pet); setSelectedSkills([]) }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                  selectedPet?.id === pet.id ? 'bg-blue-50' : ''
                }`}
              >
                <img
                  src={getPetImagePath(pet.id, pet.image)}
                  alt={pet.nameZh}
                  className="w-8 h-8 object-contain"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
                <div className="min-w-0">
                  <div className="font-medium truncate">{pet.nameZh}</div>
                  <div className="text-xs text-gray-400">
                    NO.{String(pet.id).padStart(3, '0')} {pet.stats.baseStats}
                  </div>
                </div>
                <div className="ml-auto flex gap-0.5 shrink-0">
                  {pet.attributes.map(attr => (
                    <img
                      key={attr}
                      src={ATTRIBUTE_ICONS[attr]}
                      alt={ATTRIBUTE_NAMES[attr]}
                      className="w-4 h-4 object-contain"
                      title={ATTRIBUTE_NAMES[attr]}
                      loading="lazy"
                    />
                  ))}
                </div>
              </button>
            ))}
            {displayCount < filtered.length && (
              <div className="text-center py-2 text-xs text-gray-400">
                滚动加载更多...
              </div>
            )}
            {filtered.length === 0 && (
              <div className="text-center py-8 text-sm text-gray-400">没有找到精灵</div>
            )}
          </div>
        </div>

        {/* 右侧：配置面板 */}
        <div className="flex-1 p-4 overflow-y-auto">
          {selectedPet ? (
            <>
              <h3 className="text-lg font-bold mb-3">{selectedPet.nameZh}</h3>

              {/* 属性 */}
              <div className="flex gap-1.5 mb-3">
                {selectedPet.attributes.map(attr => (
                  <span
                    key={attr}
                    className="px-2 py-0.5 rounded text-xs font-medium"
                    style={{
                      backgroundColor: ATTRIBUTE_COLORS[attr]?.bg || '#eee',
                      color: ATTRIBUTE_COLORS[attr]?.text || '#333',
                    }}
                  >
                    {ATTRIBUTE_NAMES[attr]}
                  </span>
                ))}
              </div>

              {/* 种族值条形图 */}
              <div className="mb-3 space-y-1">
                {([
                  ['HP', selectedPet.stats.health, '#f59e0b'],
                  ['物攻', selectedPet.stats.physicalAttack, '#ef4444'],
                  ['魔攻', selectedPet.stats.magicAttack, '#3b82f6'],
                  ['物防', selectedPet.stats.physicalDefense, '#22c55e'],
                  ['魔防', selectedPet.stats.magicDefense, '#a855f7'],
                  ['速度', selectedPet.stats.speed, '#06b6d4'],
                ] as [string, number, string][]).map(([label, val, color]) => (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <span className="w-6 text-gray-500">{label}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, val / 160 * 100)}%`, backgroundColor: color }} />
                    </div>
                    <span className="w-6 text-right font-medium">{val}</span>
                  </div>
                ))}
                <div className="text-right text-xs text-gray-400">总和 {selectedPet.stats.baseStats}</div>
              </div>

              {/* 等级 */}
              <div className="mb-3">
                <label className="text-xs text-gray-600 block mb-1">等级</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={level}
                  onChange={e => setLevel(Number(e.target.value))}
                  className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-sm"
                />
              </div>

              {/* 技能选择 */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-gray-600">选择技能（最多4个）</label>
                  <span className="text-xs text-gray-400">{selectedSkills.length}/4</span>
                </div>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {selectedPet.skills.map(s => {
                    const sk = skillMap.get(s.name)
                    return (
                      <label key={s.name} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={selectedSkills.includes(s.name)}
                          onChange={() => toggleSkill(s.name)}
                          disabled={!selectedSkills.includes(s.name) && selectedSkills.length >= 4}
                          className="rounded"
                        />
                        <span className="w-3 h-3 rounded text-white text-[8px] flex items-center justify-center font-bold shrink-0"
                          style={{ backgroundColor: sk ? (ATTRIBUTE_COLORS[sk.attribute]?.color || '#999') : '#ccc' }}>
                        </span>
                        <span className="flex-1">{s.name}</span>
                        {sk && <span className="text-gray-400">{sk.category} {sk.power > 0 ? sk.power : ''} E{sk.energy}</span>}
                        <span className="text-gray-300">Lv.{s.level}</span>
                      </label>
                    )
                  })}
                  {/* 血脉技能 */}
                  {selectedPet.bloodlineSkills.map(name => {
                    const sk = skillMap.get(name)
                    if (!sk) return null
                    return (
                      <label key={`bl-${name}`} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-purple-50 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={selectedSkills.includes(name)}
                          onChange={() => toggleSkill(name)}
                          disabled={!selectedSkills.includes(name) && selectedSkills.length >= 4}
                          className="rounded"
                        />
                        <span className="w-3 h-3 rounded text-white text-[8px] flex items-center justify-center font-bold shrink-0"
                          style={{ backgroundColor: '#a855f7' }}>
                        </span>
                        <span className="flex-1 text-purple-600">{name}</span>
                        <span className="text-gray-400">{sk.category} {sk.power > 0 ? sk.power : ''} E{sk.energy}</span>
                        <span className="text-purple-400 text-[10px]">血脉</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* 确认 */}
              <button
                onClick={handleConfirm}
                disabled={selectedSkills.length === 0}
                className="w-full py-2 rounded-lg bg-blue-500 text-white font-medium text-sm hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
              >
                确认选择
              </button>
            </>
          ) : (
            <div className="text-center py-12 text-gray-400 text-sm">
              从左侧选择一只精灵
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
