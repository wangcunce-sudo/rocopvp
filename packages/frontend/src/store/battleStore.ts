import { create } from 'zustand'
import { useDexStore } from './dexStore'
import type {
  BattlePet, BattleSkillSlot, Buff, Mark,
  AttributeKey, IndividualValues, NatureKey, Pet,
  Skill, ComputedStats, SpeedResult, DamageResult, RoundRecord,
  WeatherType, FieldType,
} from '@rocopvp/shared'
import { calcAllStats, calcDamageFromBattle, calcStatStageMultiplier, judgeSpeed, getTypeMultiplier } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES } from '@rocopvp/shared'
import { resolveTransmission, resolveMarks, resolveRoundEnd } from '@rocopvp/shared'

/** 己方精灵配置 */
export interface PlayerPetConfig {
  pet: Pet
  level: number
  nature: NatureKey
  ivs: IndividualValues
  selectedSkills: string[]
  bloodline: string | null
}

/** 敌方精灵配置（不完全信息） */
export interface EnemyPetConfig {
  pet: Pet
  level: number
  hpPercent: number
  currentHp: number
  maxHp: number
  knownSkills: string[]        // 用户确认的技能
  inferredSkills: string[]    // 推断的技能
  bloodline: string | null
}

/** 可回退的战场快照（只存每回合可变的战斗状态） */
interface BattleSnapshot {
  myBattlePet: BattlePet | null
  enemyBattlePet: BattlePet | null
  round: number
  weather: WeatherType | null
  field: FieldType | null
  selectedMySkillIndex: number | null
  selectedEnemySkillIndex: number | null
}

interface BattleState {
  // 己方
  myPets: PlayerPetConfig[]
  myActiveIndex: number
  myBattlePet: BattlePet | null

  // 敌方
  enemyPets: EnemyPetConfig[]
  enemyActiveIndex: number
  enemyBattlePet: BattlePet | null

  // 战斗状态
  round: number
  log: RoundRecord[]
  weather: WeatherType | null
  field: FieldType | null

  // 伤害计算预览
  lastDamageResult: DamageResult | null
  lastSpeedResult: SpeedResult | null

  // 技能点选（用于速度判定联动）
  selectedMySkillIndex: number | null
  selectedEnemySkillIndex: number | null

  // 回退快照栈（最多保存10步）
  undoStack: BattleSnapshot[]

  // 操作
  setMyPets: (pets: PlayerPetConfig[]) => void
  setMyActive: (index: number) => void
  setEnemyPets: (pets: EnemyPetConfig[]) => void
  setEnemyActive: (index: number) => void
  selectMySkill: (index: number | null) => void
  selectEnemySkill: (index: number | null) => void
  setEnemyHpPercent: (percent: number) => void
  confirmEnemySkill: (skillName: string) => void
  removeEnemySkill: (skillName: string) => void
  replaceMySkill: (skillIndex: number, newSkillName: string) => void
  replaceEnemySkill: (skillIndex: number, newSkillName: string) => void
  inferEnemyBloodline: () => void
  removePet: (side: 'my' | 'enemy', index: number) => void
  importTeam: (side: 'my' | 'enemy', configs: (PlayerPetConfig | EnemyPetConfig)[]) => void
  setWeather: (weather: WeatherType | null) => void
  setField: (field: FieldType | null) => void

  // Buff/Mark 操作
  addBuff: (side: 'my' | 'enemy', buff: Buff) => void
  removeBuff: (side: 'my' | 'enemy', type: string) => void
  addMark: (side: 'my' | 'enemy', mark: Mark) => void
  removeMark: (side: 'my' | 'enemy', type: string) => void

  // 伤害计算
  calculateDamage: (
    side: 'my' | 'enemy',
    skillName: string,
    attackerBuffs: Buff[],
    defenderBuffs: Buff[]
  ) => DamageResult | null

  // 速度判定
  calculateSpeed: (
    mySkill: Skill | null,
    enemySkill: Skill | null,
    myBuffs: Buff[],
    enemyBuffs: Buff[]
  ) => SpeedResult | null

  // 回合管理
  nextRound: () => void
  undoRound: () => void   // 回退到上一回合
  // 传动操作
  setSkillTransmission: (side: 'my' | 'enemy', skillIndex: number, layers: number) => void
  // 回合结算（传动+印记+特性）
  resolveRound: () => string[]
  // 能量操作
  useEnergy: (side: 'my' | 'enemy', skillIndex: number, amount: number) => void
  gatherEnergy: (side: 'my' | 'enemy') => void
  reset: () => void
}

/** 默认个体值（全10） */
const DEFAULT_IVS: IndividualValues = {
  health: 10, physicalAttack: 10, magicAttack: 10,
  physicalDefense: 10, magicDefense: 10, speed: 10,
}

/** 将配置转换为 BattlePet */
function toBattlePet(
  config: PlayerPetConfig | EnemyPetConfig,
  allSkills: Map<string, Skill>
): BattlePet | null {
  const pet = config.pet
  const level = config.level
  const ivs = 'ivs' in config ? config.ivs : DEFAULT_IVS
  const nature = 'nature' in config ? config.nature : 'hardy'
  const stats = calcAllStats(pet.stats, ivs, nature)

  let selectedSkillNames: string[]
  if ('selectedSkills' in config) {
    selectedSkillNames = config.selectedSkills
  } else {
    selectedSkillNames = [...config.knownSkills, ...config.inferredSkills]
  }

  const battleSkills: BattleSkillSlot[] = selectedSkillNames.map(name => {
    const skill = allSkills.get(name)
    if (!skill) {
      console.warn('[toBattlePet] Skill not found:', name, 'for pet:', pet.nameZh)
      return null
    }
    return {
      skill,
      currentEnergy: 10,   // 初始能量固定为10（特殊特性的精灵除外）
      maxEnergy: skill.energy,
      transmissionLayers: 0,
    }
  }).filter((s): s is BattleSkillSlot => s !== null)

  const bloodlineSkills = pet.bloodlineSkills
    .map(name => allSkills.get(name))
    .filter(Boolean) as Skill[]

  const maxHp = stats.health
  const currentHp = 'currentHp' in config ? config.currentHp : maxHp

  return {
    petId: pet.id,
    petImage: pet.image,
    name: pet.nameZh,
    key: pet.key,
    attributes: pet.attributes,
    level,
    nature,
    ivs,
    baseStats: pet.stats,
    computedStats: stats,
    traitName: pet.traitName,
    bloodline: config.bloodline,
    skills: battleSkills,
    bloodlineSkills,
    buffs: [],
    marks: [],
    currentHp,
    maxHp,
  }
}

export const useBattleStore = create<BattleState>((set, get) => ({
  myPets: [],
  myActiveIndex: 0,
  myBattlePet: null,
  enemyPets: [],
  enemyActiveIndex: 0,
  enemyBattlePet: null,
  round: 1,
  log: [],
  weather: null,
  field: null,
  lastDamageResult: null,
  lastSpeedResult: null,
  selectedMySkillIndex: null,
  selectedEnemySkillIndex: null,
  undoStack: [],

  setMyPets: (pets) => {
    const allSkills = useDexStore.getState().skillMap
    const myBattlePet = pets.length > 0 ? toBattlePet(pets[0], allSkills) : null
    set({ myPets: pets, myActiveIndex: 0, myBattlePet })
  },

  setMyActive: (index) => {
    const { myPets } = get()
    const allSkills = useDexStore.getState().skillMap
    const myBattlePet = myPets[index] ? toBattlePet(myPets[index], allSkills) : null
    set({ myActiveIndex: index, myBattlePet })
  },

  setEnemyPets: (pets) => {
    const allSkills = useDexStore.getState().skillMap
    const enemyBattlePet = pets.length > 0 ? toBattlePet(pets[0], allSkills) : null
    set({ enemyPets: pets, enemyActiveIndex: 0, enemyBattlePet })
  },

  setEnemyActive: (index) => {
    const { enemyPets } = get()
    const allSkills = useDexStore.getState().skillMap
    const enemyBattlePet = enemyPets[index] ? toBattlePet(enemyPets[index], allSkills) : null
    set({ enemyActiveIndex: index, enemyBattlePet })
  },

  setEnemyHpPercent: (percent) => {
    const { enemyBattlePet } = get()
    if (!enemyBattlePet) return
    set({
      enemyBattlePet: {
        ...enemyBattlePet,
        currentHp: Math.floor(enemyBattlePet.maxHp * percent / 100),
      },
    })
    // 同步到 config
    const { enemyPets, enemyActiveIndex } = get()
    const updated = [...enemyPets]
    if (updated[enemyActiveIndex]) {
      updated[enemyActiveIndex] = {
        ...updated[enemyActiveIndex],
        hpPercent: percent,
        currentHp: Math.floor(updated[enemyActiveIndex].maxHp * percent / 100),
      }
      set({ enemyPets: updated })
    }
  },

  confirmEnemySkill: (skillName) => {
    const { enemyPets, enemyActiveIndex } = get()
    const updated = [...enemyPets]
    if (updated[enemyActiveIndex]) {
      const ep = updated[enemyActiveIndex]
      if (!ep.knownSkills.includes(skillName)) {
        updated[enemyActiveIndex] = {
          ...ep,
          knownSkills: [...ep.knownSkills, skillName],
        }
        set({ enemyPets: updated })
      }
    }
    // 重新生成 battlePet
    get().setEnemyActive(enemyActiveIndex)
  },

  removeEnemySkill: (skillName) => {
    const { enemyPets, enemyActiveIndex } = get()
    const updated = [...enemyPets]
    if (updated[enemyActiveIndex]) {
      const ep = updated[enemyActiveIndex]
      updated[enemyActiveIndex] = {
        ...ep,
        knownSkills: ep.knownSkills.filter(s => s !== skillName),
      }
      set({ enemyPets: updated })
    }
    get().setEnemyActive(enemyActiveIndex)
  },

  replaceMySkill: (skillIndex, newSkillName) => {
    const { myPets, myActiveIndex } = get()
    const updated = [...myPets]
    if (updated[myActiveIndex]) {
      const mp = updated[myActiveIndex]
      const newSkills = [...mp.selectedSkills]
      if (skillIndex >= 0 && skillIndex < newSkills.length) {
        newSkills[skillIndex] = newSkillName
        updated[myActiveIndex] = { ...mp, selectedSkills: newSkills }
        set({ myPets: updated })
        get().setMyActive(myActiveIndex)
      }
    }
  },

  replaceEnemySkill: (skillIndex, newSkillName) => {
    const { enemyPets, enemyActiveIndex } = get()
    const updated = [...enemyPets]
    if (updated[enemyActiveIndex]) {
      const ep = updated[enemyActiveIndex]
      const newKnown = [...ep.knownSkills]
      if (skillIndex >= 0 && skillIndex < newKnown.length) {
        newKnown[skillIndex] = newSkillName
        updated[enemyActiveIndex] = { ...ep, knownSkills: newKnown }
        set({ enemyPets: updated })
        get().setEnemyActive(enemyActiveIndex)
      }
    }
  },

  inferEnemyBloodline: () => {
    const { enemyPets, enemyActiveIndex } = get()
    const ep = enemyPets[enemyActiveIndex]
    if (!ep) return
    for (const skillName of ep.knownSkills) {
      if (ep.pet.bloodlineSkills.includes(skillName)) {
        set({
          enemyPets: enemyPets.map((p, i) =>
            i === enemyActiveIndex ? { ...p, bloodline: skillName } : p
          ),
        })
        return
      }
    }
  },

  removePet: (side, index) => {
    if (side === 'my') {
      const { myPets, myActiveIndex } = get()
      if (index < 0 || index >= myPets.length) return
      const newPets = [...myPets]
      newPets.splice(index, 1)
      const newActiveIndex = myActiveIndex >= newPets.length
        ? Math.max(0, newPets.length - 1)
        : myActiveIndex
      const allSkills = useDexStore.getState().skillMap
      const myBattlePet = newPets.length > 0 && newActiveIndex >= 0
        ? toBattlePet(newPets[newActiveIndex], allSkills)
        : null
      set({ myPets: newPets, myActiveIndex: newActiveIndex, myBattlePet })
    } else {
      const { enemyPets, enemyActiveIndex } = get()
      if (index < 0 || index >= enemyPets.length) return
      const newPets = [...enemyPets]
      newPets.splice(index, 1)
      const newActiveIndex = enemyActiveIndex >= newPets.length
        ? Math.max(0, newPets.length - 1)
        : enemyActiveIndex
      const allSkills = useDexStore.getState().skillMap
      const enemyBattlePet = newPets.length > 0 && newActiveIndex >= 0
        ? toBattlePet(newPets[newActiveIndex], allSkills)
        : null
      set({ enemyPets: newPets, enemyActiveIndex: newActiveIndex, enemyBattlePet })
    }
  },

  importTeam: (side, configs) => {
    if (side === 'my') {
      const allSkills = useDexStore.getState().skillMap
      const newPets = [...get().myPets, ...configs.filter(c => 'selectedSkills' in c)] as PlayerPetConfig[]
      const myBattlePet = newPets.length > 0
        ? toBattlePet(newPets[0], allSkills)
        : null
      set({ myPets: newPets, myActiveIndex: 0, myBattlePet })
    } else {
      const allSkills = useDexStore.getState().skillMap
      const newPets = [...get().enemyPets, ...configs.filter(c => !('selectedSkills' in c))] as EnemyPetConfig[]
      const enemyBattlePet = newPets.length > 0
        ? toBattlePet(newPets[0], allSkills)
        : null
      set({ enemyPets: newPets, enemyActiveIndex: 0, enemyBattlePet })
    }
  },

  setWeather: (weather) => {
    set({ weather })
  },

  setField: (field) => {
    set({ field })
  },

  addBuff: (side, buff) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return
    const existing = bp.buffs.findIndex(b => b.type === buff.type)
    const newBuffs = [...bp.buffs]
    if (existing >= 0) {
      newBuffs[existing] = buff
    } else {
      newBuffs.push(buff)
    }
    set({ [key]: { ...bp, buffs: newBuffs } })
  },

  removeBuff: (side, type) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return
    set({ [key]: { ...bp, buffs: bp.buffs.filter(b => b.type !== type) } })
  },

  addMark: (side, mark) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return
    const existing = bp.marks.findIndex(m => m.type === mark.type)
    const newMarks = [...bp.marks]
    if (existing >= 0) {
      newMarks[existing] = mark
    } else {
      newMarks.push(mark)
    }
    set({ [key]: { ...bp, marks: newMarks } })
  },

  removeMark: (side, type) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return
    set({ [key]: { ...bp, marks: bp.marks.filter(m => m.type !== type) } })
  },

  calculateDamage: (side, skillName, attackerBuffs, defenderBuffs) => {
    const attacker = side === 'my' ? get().myBattlePet : get().enemyBattlePet
    const defender = side === 'my' ? get().enemyBattlePet : get().myBattlePet
    if (!attacker || !defender) return null

    const skill = attacker.skills.find(s => s.skill.name === skillName)?.skill
    if (!skill) return null

    const result = calcDamageFromBattle(skill, attacker, defender, attackerBuffs, defenderBuffs)
    set({ lastDamageResult: result })
    return result
  },

  calculateSpeed: (mySkill, enemySkill, myBuffs, enemyBuffs) => {
    const my = get().myBattlePet
    const enemy = get().enemyBattlePet
    if (!my || !enemy) return null

    const mySpeedBuff = myBuffs?.find(b => b.type === 'speed')?.stages || 0
    const enemySpeedBuff = enemyBuffs?.find(b => b.type === 'speed')?.stages || 0
    const mySpeed = my.computedStats.speed + mySpeedBuff * 10
    const enemySpeed = enemy.computedStats.speed + enemySpeedBuff * 10

    const result = judgeSpeed(
      mySpeed, enemySpeed,
      mySkill?.priority ?? 0, enemySkill?.priority ?? 0,
    )
    set({ lastSpeedResult: result })
    return result
  },

  nextRound: () => {
    const { round, myBattlePet, enemyBattlePet, weather, field,
            selectedMySkillIndex, selectedEnemySkillIndex, undoStack } = get()
    // 保存快照
    const snapshot: BattleSnapshot = {
      myBattlePet, enemyBattlePet, round, weather, field,
      selectedMySkillIndex, selectedEnemySkillIndex,
    }
    const newStack = [...undoStack, snapshot].slice(-10)  // 最多10步
    set({ round: round + 1, undoStack: newStack })
  },

  undoRound: () => {
    const { undoStack } = get()
    if (undoStack.length === 0) return
    const prev = undoStack[undoStack.length - 1]
    const newStack = undoStack.slice(0, -1)
    set({ ...prev, undoStack: newStack, lastDamageResult: null, lastSpeedResult: null })
  },

  setSkillTransmission: (side, skillIndex, layers) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return
    const newSkills = [...bp.skills]
    if (newSkills[skillIndex]) {
      newSkills[skillIndex] = { ...newSkills[skillIndex], transmissionLayers: layers }
      set({ [key]: { ...bp, skills: newSkills } })
    }
  },

  resolveRound: () => {
    const { myBattlePet, enemyBattlePet, round, weather, field,
            selectedMySkillIndex, selectedEnemySkillIndex, undoStack } = get()
    if (!myBattlePet || !enemyBattlePet) return []

    // 保存快照（回合结算前）
    const snapshot: BattleSnapshot = {
      myBattlePet, enemyBattlePet, round, weather, field,
      selectedMySkillIndex, selectedEnemySkillIndex,
    }
    const newStack = [...undoStack, snapshot].slice(-10)
    set({ undoStack: newStack })

    const logs: string[] = []

    // 1. 传动结算（我方）
    const mySlots = myBattlePet.skills.map(s => ({ ...s, skill: s.skill }))
    const myTx = resolveTransmission(mySlots)
    if (myTx.triggered) {
      logs.push(`我方 ${myTx.description}`)
      set({ myBattlePet: { ...myBattlePet, skills: mySlots } })
    }

    // 2. 印记结算 + 能量回复
    const processMarks = (bp: BattlePet, label: string) => {
      let updated = { ...bp }
      for (const mark of updated.marks) {
        if (mark.type === 'photosynthesis') {
          const gain = mark.stacks * 5
          const newSkills = updated.skills.map(s => ({
            ...s,
            currentEnergy: Math.min(s.maxEnergy, s.currentEnergy + gain),
          }))
          logs.push(`【${label}光合印记】回复 ${gain} 能量`)
          updated = { ...updated, skills: newSkills }
        }
      }
      return updated
    }

    const newMy = processMarks(myBattlePet, '我方')
    const newEnemy = processMarks(enemyBattlePet, '敌方')
    set({ myBattlePet: newMy, enemyBattlePet: newEnemy })

    // 3. 回合 +1
    set(state => ({ round: state.round + 1 }))

    return logs
  },

  useEnergy: (side, skillIndex, amount) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return
    const newSkills = [...bp.skills]
    if (newSkills[skillIndex]) {
      newSkills[skillIndex] = {
        ...newSkills[skillIndex],
        currentEnergy: Math.max(0, newSkills[skillIndex].currentEnergy - amount),
      }
      set({ [key]: { ...bp, skills: newSkills } })
    }
  },

  gatherEnergy: (side) => {
    const key = side === 'my' ? 'myBattlePet' : 'enemyBattlePet'
    const bp = get()[key]
    if (!bp) return

    // 基础聚能回复量 = 5（每次点击聚能，该精灵所有技能 +5 能量）
    const energyGain = 5
    const newSkills = bp.skills.map(s => ({
      ...s,
      currentEnergy: Math.min(s.maxEnergy, s.currentEnergy + energyGain),
    }))
    set({ [key]: { ...bp, skills: newSkills } })
  },

  selectMySkill: (index: number | null) => {
    set({ selectedMySkillIndex: index })
    // 联动速度计算
    const { selectedEnemySkillIndex, myBattlePet, enemyBattlePet } = get()
    if (myBattlePet && enemyBattlePet) {
      const mySkill = index !== null ? myBattlePet.skills[index]?.skill || null : null
      const enemySkill = selectedEnemySkillIndex !== null
        ? enemyBattlePet.skills[selectedEnemySkillIndex]?.skill || null : null
      // 直接调用 judgeSpeed 并存到 lastSpeedResult
      const mySpeed = myBattlePet.computedStats.speed
      const enemySpeed = enemyBattlePet.computedStats.speed
      const result = judgeSpeed(mySpeed, enemySpeed, mySkill?.priority ?? 0, enemySkill?.priority ?? 0)
      set({ lastSpeedResult: result })
    }
  },

  selectEnemySkill: (index: number | null) => {
    set({ selectedEnemySkillIndex: index })
    const { selectedMySkillIndex, myBattlePet, enemyBattlePet } = get()
    if (myBattlePet && enemyBattlePet) {
      const mySkill = selectedMySkillIndex !== null
        ? myBattlePet.skills[selectedMySkillIndex]?.skill || null : null
      const enemySkill = index !== null
        ? enemyBattlePet.skills[index]?.skill || null : null
      const mySpeed = myBattlePet.computedStats.speed
      const enemySpeed = enemyBattlePet.computedStats.speed
      const result = judgeSpeed(mySpeed, enemySpeed, mySkill?.priority ?? 0, enemySkill?.priority ?? 0)
      set({ lastSpeedResult: result })
    }
  },

  reset: () => {
    set({
      myPets: [], myActiveIndex: 0, myBattlePet: null,
      enemyPets: [], enemyActiveIndex: 0, enemyBattlePet: null,
      round: 1, log: [], weather: null, field: null,
      lastDamageResult: null, lastSpeedResult: null,
      selectedMySkillIndex: null, selectedEnemySkillIndex: null,
      undoStack: [],
    })
  },
}))
