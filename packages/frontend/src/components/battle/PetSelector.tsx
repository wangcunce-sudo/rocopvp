import { useState, useMemo } from 'react'
import type { Pet, Skill, NatureKey, IndividualValues, AttributeKey } from '@rocopvp/shared'
import {
  ATTRIBUTE_NAMES,
  ATTRIBUTE_COLORS,
  NATURE_MODIFIERS,
} from '@rocopvp/shared'
import StatBar from './StatBar'
import SkillSelector from './SkillSelector'

export interface SelectedPetConfig {
  pet: Pet
  level: number
  nature: NatureKey
  ivs: IndividualValues
  selectedSkills: string[]
  bloodline: string | null
}

interface PetSelectorProps {
  open: boolean
  onClose: () => void
  pets: Pet[]
  skills: Skill[]
  onSelect: (config: SelectedPetConfig) => void
  mode: 'my' | 'enemy'
}

const STAT_KEYS: (keyof IndividualValues)[] = [
  'health', 'physicalAttack', 'magicAttack',
  'physicalDefense', 'magicDefense', 'speed',
]

const STAT_NAMES: Record<string, string> = {
  health: 'HP',
  physicalAttack: '物攻',
  magicAttack: '魔攻',
  physicalDefense: '物防',
  magicDefense: '魔防',
  speed: '速度',
}

const NATURE_NAMES: Record<NatureKey, string> = {
  hardy: '孤单', lonely: '怕寂寞', brave: '勇敢', adamant: '固执', naughty: '调皮',
  bold: '大胆', docile: '温顺', relaxed: '悠闲', impish: '淘气', lax: '乐天',
  timid: '胆小', hasty: '急躁', serious: '认真', jolly: '开朗', naive: '天真',
  modest: '保守', mild: '温和', quiet: '马虎', bashful: '害羞', rash: '自大',
  calm: '沉着', gentle: '温厚', sassy: '慢吞吞', careful: '慎重', quirky: '浮躁',
}

const ALL_NATURES: NatureKey[] = [
  'hardy', 'lonely', 'brave', 'adamant', 'naughty',
  'bold', 'docile', 'relaxed', 'impish', 'lax',
  'timid', 'hasty', 'serious', 'jolly', 'naive',
  'modest', 'mild', 'quiet', 'bashful', 'rash',
  'calm', 'gentle', 'sassy', 'careful', 'quirky',
]

const ALL_ATTRIBUTES: AttributeKey[] = [
  'normal', 'light', 'fire', 'water', 'ice', 'grass',
  'ground', 'electric', 'poison', 'bug', 'fighting', 'wing',
  'cute', 'ghost', 'demon', 'mechanical', 'fantasy', 'dragon',
]

const DEFAULT_IVS: IndividualValues = {
  health: 10, physicalAttack: 10, magicAttack: 10,
  physicalDefense: 10, magicDefense: 10, speed: 10,
}

export default function PetSelector({
  open, onClose, pets, skills, onSelect, mode,
}: PetSelectorProps) {
  const [search, setSearch] = useState('')
  const [attrFilter, setAttrFilter] = useState<AttributeKey | ''>('')
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [level, setLevel] = useState(60)
  const [nature, setNature] = useState<NatureKey>('hardy')
  const [ivs, setIvs] = useState<IndividualValues>({ ...DEFAULT_IVS })
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [bloodline, setBloodline] = useState<string | null>(null)

  const skillMap = useMemo(() => new Map(skills.map(s => [s.id, s])), [skills])

  const filteredPets = useMemo(() => {
    return pets.filter(pet => {
      if (attrFilter && !pet.attributes.includes(attrFilter)) return false
      if (search && !pet.nameZh.includes(search)) return false
      return true
    })
  }, [pets, search, attrFilter])

  // 选中精灵后，收集可学技能列表
  const availableSkillIds = useMemo(() => {
    if (!selectedPet) return []
    const ids = new Set<string>()
    for (const ps of selectedPet.skills) {
      if (skillMap.has(ps.name)) {
        ids.add(ps.name)
      }
    }
    for (const name of selectedPet.bloodlineSkills) {
      ids.add(name)
    }
    return [...ids]
  }, [selectedPet, skillMap])

  // 血脉技能 ID 列表（聚能技能，不在4个格子中）
  const bloodlineSkillIds = useMemo(() => {
    if (!selectedPet) return []
    return selectedPet.bloodlineSkills.filter(id => skillMap.has(id))
  }, [selectedPet, skillMap])

  function handleSelectPet(pet: Pet) {
    setSelectedPet(pet)
    setSelectedSkills([])
    setBloodline(null)
    setIvs({ ...DEFAULT_IVS })
    setLevel(60)
    setNature('hardy')
  }

  function handleIvChange(key: keyof IndividualValues, value: number) {
    const clamped = Math.max(0, Math.min(31, value))
    setIvs(prev => ({ ...prev, [key]: clamped }))
  }

  function handleConfirm() {
    if (!selectedPet) return
    onSelect({
      pet: selectedPet,
      level,
      nature,
      ivs,
      selectedSkills,
      bloodline,
    })
  }

  function handleClose() {
    setSearch('')
    setAttrFilter('')
    setSelectedPet(null)
    setSelectedSkills([])
    setBloodline(null)
    setIvs({ ...DEFAULT_IVS })
    setLevel(60)
    setNature('hardy')
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/30" onClick={handleClose} />

      {/* 弹窗主体 */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-4xl w-full mx-4 max-h-[85vh] flex flex-col">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-800">
            {mode === 'my' ? '选择我方精灵' : '配置敌方精灵'}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* 左侧：精灵列表 */}
          <div className="w-64 border-r border-gray-100 flex flex-col flex-shrink-0">
            {/* 搜索 */}
            <div className="p-3 border-b border-gray-100">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="搜索精灵..."
                className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
              />
            </div>

            {/* 属性筛选 */}
            <div className="p-3 border-b border-gray-100">
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => setAttrFilter('')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors ${
                    !attrFilter ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  全部
                </button>
                {ALL_ATTRIBUTES.map(attr => (
                  <button
                    key={attr}
                    onClick={() => setAttrFilter(attr === attrFilter ? '' : attr)}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors"
                    style={{
                      backgroundColor: attrFilter === attr ? ATTRIBUTE_COLORS[attr].color : ATTRIBUTE_COLORS[attr].bg,
                      color: attrFilter === attr ? '#fff' : ATTRIBUTE_COLORS[attr].text,
                    }}
                  >
                    {ATTRIBUTE_NAMES[attr]}
                  </button>
                ))}
              </div>
            </div>

            {/* 精灵列表 */}
            <div className="flex-1 overflow-y-auto">
              {filteredPets.map(pet => {
                const isActive = selectedPet?.id === pet.id
                return (
                  <button
                    key={pet.id}
                    onClick={() => handleSelectPet(pet)}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                      isActive ? 'bg-orange-50 border-r-2 border-orange-400' : 'hover:bg-gray-50'
                    }`}
                  >
                    <img
                      src={pet.image}
                      alt={pet.nameZh}
                      className="w-8 h-8 object-contain flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{pet.nameZh}</div>
                      <div className="flex gap-1">
                        {pet.attributes.map(attr => (
                          <span
                            key={attr}
                            className="attribute-badge"
                            style={{
                              backgroundColor: ATTRIBUTE_COLORS[attr].bg,
                              color: ATTRIBUTE_COLORS[attr].color,
                            }}
                          >
                            {ATTRIBUTE_NAMES[attr]}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                )
              })}
              {filteredPets.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">没有找到精灵</p>
              )}
            </div>
          </div>

          {/* 右侧：配置面板 */}
          <div className="flex-1 overflow-y-auto p-6">
            {!selectedPet ? (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                请从左侧选择一只精灵
              </div>
            ) : (
              <div className="space-y-5">
                {/* 精灵基本信息 */}
                <div className="flex items-start gap-4">
                  <img
                    src={selectedPet.image}
                    alt={selectedPet.nameZh}
                    className="w-16 h-16 object-contain flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold">{selectedPet.nameZh}</h3>
                      {selectedPet.attributes.map(attr => (
                        <span
                          key={attr}
                          className="attribute-badge"
                          style={{
                            backgroundColor: ATTRIBUTE_COLORS[attr].bg,
                            color: ATTRIBUTE_COLORS[attr].color,
                          }}
                        >
                          {ATTRIBUTE_NAMES[attr]}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mb-1">
                      特性：{selectedPet.traitName}
                    </p>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {selectedPet.traitDescription}
                    </p>
                  </div>
                </div>

                {/* 种族值条形图 */}
                <StatBar stats={selectedPet.stats} label="种族值" />

                {/* 等级 + 性格 */}
                <div className="grid grid-cols-2 gap-4">
                  {/* 等级 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      等级
                    </label>
                    <select
                      value={level}
                      onChange={e => setLevel(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    >
                      {Array.from({ length: 51 }, (_, i) => i + 10).map(lv => (
                        <option key={lv} value={lv}>{lv}</option>
                      ))}
                    </select>
                  </div>

                  {/* 性格 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      性格
                    </label>
                    <select
                      value={nature}
                      onChange={e => setNature(e.target.value as NatureKey)}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    >
                      {ALL_NATURES.map(n => {
                        const mod = NATURE_MODIFIERS[n]
                        const isNeutral = mod.up === mod.down
                        return (
                          <option key={n} value={n}>
                            {NATURE_NAMES[n]}（
                            {isNeutral
                              ? '无修正'
                              : `${STAT_NAMES[mod.up]}+ ${STAT_NAMES[mod.down]}-`
                            }）
                          </option>
                        )
                      })}
                    </select>
                  </div>
                </div>

                {/* 个体值 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    个体值
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {STAT_KEYS.map(key => (
                      <div key={key}>
                        <label className="block text-[10px] text-gray-400 text-center mb-0.5">
                          {STAT_NAMES[key]}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={31}
                          value={ivs[key]}
                          onChange={e => handleIvChange(key, Number(e.target.value))}
                          className="w-full px-1.5 py-1 border border-gray-200 rounded-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 血脉选择 */}
                {bloodlineSkillIds.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      血脉（聚能技能）
                    </label>
                    <select
                      value={bloodline ?? ''}
                      onChange={e => setBloodline(e.target.value || null)}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
                    >
                      <option value="">无</option>
                      {bloodlineSkillIds.map(id => {
                        const skill = skillMap.get(id)
                        return (
                          <option key={id} value={id}>
                            {skill?.name ?? id}
                          </option>
                        )
                      })}
                    </select>
                  </div>
                )}

                {/* 技能选择 */}
                <SkillSelector
                  availableSkills={availableSkillIds}
                  allSkills={skills}
                  selected={selectedSkills}
                  maxSlots={4}
                  onChange={setSelectedSkills}
                />

                {/* 血脉技能提示 */}
                {bloodlineSkillIds.length > 0 && (
                  <div className="text-xs text-gray-400">
                    血脉技能为聚能技能，不占用技能格子
                  </div>
                )}

                {/* 确认按钮 */}
                <div className="pt-2">
                  <button
                    onClick={handleConfirm}
                    disabled={selectedSkills.length === 0}
                    className="w-full py-2.5 bg-orange-400 hover:bg-orange-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm transition-colors"
                  >
                    确认选择
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
