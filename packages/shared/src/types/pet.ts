import type { AttributeKey } from './attribute'

/** 精灵种族值 */
export interface PetStats {
  health: number
  physicalAttack: number
  magicAttack: number
  physicalDefense: number
  magicDefense: number
  speed: number
  baseStats: number  // 总和
}

/** 个体值 (0-31) */
export interface IndividualValues {
  health: number
  physicalAttack: number
  magicAttack: number
  physicalDefense: number
  magicDefense: number
  speed: number
}

/** 性格类型及其修正 */
export type NatureKey = 'hardy' | 'lonely' | 'brave' | 'adamant' | 'naughty'
  | 'bold' | 'docile' | 'relaxed' | 'impish' | 'lax'
  | 'timid' | 'hasty' | 'serious' | 'jolly' | 'naive'
  | 'modest' | 'mild' | 'quiet' | 'bashful' | 'rash'
  | 'calm' | 'gentle' | 'sassy' | 'careful' | 'quirky'

/** 性格修正表：影响的属性 → 修正倍率 */
export const NATURE_MODIFIERS: Record<NatureKey, { up: keyof PetStats; down: keyof PetStats }> = {
  hardy: { up: 'physicalAttack', down: 'physicalAttack' },  // 无修正（平衡性格）
  lonely: { up: 'physicalAttack', down: 'physicalDefense' },
  brave: { up: 'physicalAttack', down: 'speed' },
  adamant: { up: 'physicalAttack', down: 'magicAttack' },
  naughty: { up: 'physicalAttack', down: 'magicDefense' },
  bold: { up: 'physicalDefense', down: 'physicalAttack' },
  docile: { up: 'physicalDefense', down: 'physicalDefense' },
  relaxed: { up: 'physicalDefense', down: 'speed' },
  impish: { up: 'physicalDefense', down: 'magicAttack' },
  lax: { up: 'physicalDefense', down: 'magicDefense' },
  timid: { up: 'speed', down: 'physicalAttack' },
  hasty: { up: 'speed', down: 'physicalDefense' },
  serious: { up: 'speed', down: 'speed' },
  jolly: { up: 'speed', down: 'magicAttack' },
  naive: { up: 'speed', down: 'magicDefense' },
  modest: { up: 'magicAttack', down: 'physicalAttack' },
  mild: { up: 'magicAttack', down: 'physicalDefense' },
  quiet: { up: 'magicAttack', down: 'speed' },
  bashful: { up: 'magicAttack', down: 'magicAttack' },
  rash: { up: 'magicAttack', down: 'magicDefense' },
  calm: { up: 'magicDefense', down: 'physicalAttack' },
  gentle: { up: 'magicDefense', down: 'physicalDefense' },
  sassy: { up: 'magicDefense', down: 'speed' },
  careful: { up: 'magicDefense', down: 'magicAttack' },
  quirky: { up: 'magicDefense', down: 'magicDefense' },
}

/** 精灵进化信息 */
export interface EvolutionInfo {
  id: string
  name: string
  formId?: string
}

/** 精灵等级技能 */
export interface PetSkill {
  name: string
  level: number
}

/** 精灵数据（对应 dex-bundle.json 中的条目） */
export interface Pet {
  id: number
  nameZh: string
  key: string
  attributes: AttributeKey[]
  stats: PetStats
  evolution: EvolutionInfo[]
  skills: PetSkill[]
  bloodlineSkills: string[]
  traitName: string
  traitDescription: string
  image: string
}
