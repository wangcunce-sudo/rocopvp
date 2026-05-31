/**
 * 加载和转换 dex-bundle.json 数据
 * 将原始 JSON 数据转换为应用层类型
 */
import type { DexBundle, RawAttribute, RawPet, RawSkill } from './rawTypes'
import type { Pet, PetStats } from '../types/pet'
import type { Skill } from '../types/skill'
import type { AttributeKey } from '../types/attribute'

/** 属性原始数据（保留用于克制矩阵计算） */
export type AttributeData = RawAttribute

/**
 * 中文属性名 → 英文 AttributeKey 映射
 * S2 新增的 24 只精灵属性字段是中文，需要统一转换
 */
const ZH_TO_EN_ATTR: Record<string, AttributeKey> = {
  '普通': 'normal', '光': 'light', '火': 'fire', '水': 'water',
  '冰': 'ice', '草': 'grass', '地': 'ground', '电': 'electric',
  '毒': 'poison', '虫': 'bug', '武': 'fighting', '翼': 'wing',
  '萌': 'cute', '幽': 'ghost', '恶': 'demon', '机械': 'mechanical',
  '幻': 'fantasy', '龙': 'dragon',
}

/** 将属性值统一为英文 AttributeKey（兼容中文和英文输入） */
function normalizeAttribute(raw: string): AttributeKey {
  // 先检查是否已经是合法的英文 key
  const lower = raw.toLowerCase() as AttributeKey
  // 通过 ATTRIBUTE_NAMES 反查，判断是否是有效的英文 key
  if (ATTRIBUTE_NAMES_EN.has(lower)) return lower
  // 尝试中文映射
  const mapped = ZH_TO_EN_ATTR[raw]
  if (mapped) return mapped
  //兜底返回 normal
  console.warn(`Unknown attribute: "${raw}", falling back to "normal"`)
  return 'normal'
}

/** 英文 AttributeKey 集合，用于快速判断 */
const ATTRIBUTE_NAMES_EN: Set<string> = new Set([
  'normal', 'light', 'fire', 'water', 'ice', 'grass',
  'ground', 'electric', 'poison', 'bug', 'fighting', 'wing',
  'cute', 'ghost', 'demon', 'mechanical', 'fantasy', 'dragon',
])

/** 避免顶部循环引用，直接引用 ATTRIBUTE_NAMES 来判断 */
import { ATTRIBUTE_NAMES } from '../types/attribute'

/**
 * 解析 dex-bundle.json 原始数据
 */
export function parseDexBundle(raw: DexBundle) {
  // 先解析，再按 id 去重（dex-bundle.json 存在重复 ID 条目）
  const allPets = raw.pets.map(parsePet)
  const seenIds = new Set<number>()
  const pets: Pet[] = []
  for (const p of allPets) {
    if (!seenIds.has(p.id)) {
      seenIds.add(p.id)
      pets.push(p)
    }
  }

  const skills = raw.skills.map(parseSkill)
  const attributes = raw.attributes
  const petMap = new Map(pets.map(p => [p.id, p]))
  const skillMap = new Map(skills.map(s => [s.name, s]))

  return { pets, skills, attributes, petMap, skillMap }
}

export type ParsedDexBundle = ReturnType<typeof parseDexBundle>

function parsePet(raw: RawPet): Pet {
  const id = typeof raw.id === 'string' ? parseInt(raw.id, 10) : raw.id
  return {
    id,
    nameZh: raw.nameZh,
    key: raw.key,
    attributes: raw.attributes.map(a => normalizeAttribute(a)),
    stats: raw.stats as PetStats,
    evolution: raw.evolution,
    skills: raw.skills,
    bloodlineSkills: raw.bloodlineSkills,
    traitName: raw.traitName,
    traitDescription: raw.traitDescription,
    image: raw.image,
  }
}

function parseSkill(raw: RawSkill): Skill {
  return {
    id: raw.id,
    name: raw.name,
    attribute: raw.attribute as AttributeKey,
    category: raw.category as Skill['category'],
    power: raw.power,
    energy: raw.energy,
    pp: raw.pp,
    effect: raw.effect,
  }
}

/**
 * 精灵搜索和筛选
 */
export function filterPets(
  pets: Pet[],
  options: {
    query?: string
    attribute?: AttributeKey
    minStats?: number
    sortBy?: 'id' | 'name' | 'hp' | 'atk' | 'spatk' | 'def' | 'spdef' | 'spd' | 'total'
    sortOrder?: 'asc' | 'desc'
  } = {}
): Pet[] {
  let result = [...pets]

  // 搜索过滤
  if (options.query) {
    const q = options.query.toLowerCase()
    result = result.filter(p =>
      p.nameZh.toLowerCase().includes(q) ||
      p.key.toLowerCase().includes(q) ||
      String(p.id).includes(q)
    )
  }

  // 属性过滤
  if (options.attribute) {
    result = result.filter(p => p.attributes.includes(options.attribute!))
  }

  // 排序
  const sortFn = getSortFunction(options.sortBy, options.sortOrder)
  if (sortFn) {
    result.sort(sortFn)
  }

  return result
}

function getSortFunction(
  sortBy?: string,
  sortOrder?: 'asc' | 'desc'
): ((a: Pet, b: Pet) => number) | undefined {
  if (!sortBy) return undefined
  const dir = sortOrder === 'desc' ? -1 : 1
  const keyMap: Record<string, (p: Pet) => number> = {
    id: p => p.id,
    name: p => p.nameZh.charCodeAt(0),
    hp: p => p.stats.health,
    atk: p => p.stats.physicalAttack,
    spatk: p => p.stats.magicAttack,
    def: p => p.stats.physicalDefense,
    spdef: p => p.stats.magicDefense,
    spd: p => p.stats.speed,
    total: p => p.stats.baseStats,
  }
  const fn = keyMap[sortBy]
  if (!fn) return undefined
  return (a, b) => (fn(a) - fn(b)) * dir
}
