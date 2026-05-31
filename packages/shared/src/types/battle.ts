import type { AttributeKey } from './attribute'
import type { IndividualValues, NatureKey, PetStats } from './pet'
import type { Skill } from './skill'

/** 精灵配置面板值（经公式计算后） */
export interface ComputedStats {
  health: number
  physicalAttack: number
  magicAttack: number
  physicalDefense: number
  magicDefense: number
  speed: number
}

/** 增益/减益状态 */
export interface Buff {
  type: string        // 'physicalAttackUp', 'speedDown', ...
  stages: number      // 层数（正=增益，负=减益）
  source: string      // 来源技能名
  turnsLeft?: number  // 剩余回合
}

/** 印记状态 */
export interface Mark {
  type: string
  stacks: number
  source: string
}

/** 对战中的技能槽位 */
export interface BattleSkillSlot {
  skill: Skill
  currentEnergy: number
  maxEnergy: number
  transmissionLayers: number  // 传动层数
}

/** 对战中的精灵 */
export interface BattlePet {
  petId: number
  petImage: string          // dex-bundle 中的原始图片路径
  name: string
  key: string
  attributes: AttributeKey[]
  level: number
  nature: NatureKey
  ivs: IndividualValues
  baseStats: PetStats
  computedStats: ComputedStats
  traitName: string
  bloodline: string | null
  skills: BattleSkillSlot[]
  bloodlineSkills: Skill[]
  buffs: Buff[]
  marks: Mark[]
  currentHp: number
  maxHp: number
}

/** 速度判定结果 */
export interface SpeedResult {
  mySpeed: number
  enemySpeed: number
  myPriority: number
  enemyPriority: number
  myFirst: boolean
  reason: string
}

/** 伤害计算结果 */
export interface DamageResult {
  skill: Skill
  attacker: string
  defender: string
  effectivePower: number
  displayPower: number
  stabMultiplier: number
  typeMultiplier: number
  statStageMultiplier: number
  rawDamage: number
  finalDamage: number
  isCritical: boolean
  effectiveness: 'normal' | 'super' | 'notVery' | 'immune'
}

/** 回合记录 */
export interface RoundRecord {
  round: number
  myAction: {
    pet: string
    skill: string
    damage: number
    effectiveness: string
  }
  enemyAction: {
    pet: string
    skill: string
    damage: number
    effectiveness: string
  }
  notes: string
}

/** 天气类型 */
export type WeatherType = 'sunny' | 'rainy' | 'snowy' | 'sandy' | 'windy' | null

/** 场地类型 */
export type FieldType = 'electric' | 'grass' | 'misty' | 'psychic' | null
