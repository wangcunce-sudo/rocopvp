/**
 * dex-bundle.json 的原始数据结构（从 RocoDex 的 JSON 格式）
 */
import type { AttributeKey } from '../types/attribute'

/** 属性原始数据（dex-bundle 中的 attributes 数组元素） */
export interface RawAttribute {
  key: string
  nameZh: string
  offense: Record<string, string[]>
  defense: Record<string, string[]>
}

/** 技能原始数据（dex-bundle 中的 skills 数组元素） */
export interface RawSkill {
  id: string
  name: string
  attribute: string
  category: string
  power: number
  energy: number
  pp?: number
  effect?: string
}

/** 精灵原始数据（dex-bundle 中的 pets 数组元素） */
export interface RawPet {
  id: number | string
  nameZh: string
  key: string
  attributes: string[]
  stats: {
    health: number
    physicalAttack: number
    magicAttack: number
    physicalDefense: number
    magicDefense: number
    speed: number
    baseStats: number
  }
  evolution: Array<{ id: string; name: string; formId?: string }>
  skills: Array<{ name: string; level: number }>
  bloodlineSkills: string[]
  traitName: string
  traitDescription: string
  image: string
}

/** dex-bundle.json 完整结构 */
export interface DexBundle {
  pets: RawPet[]
  skills: RawSkill[]
  attributes: RawAttribute[]
}
