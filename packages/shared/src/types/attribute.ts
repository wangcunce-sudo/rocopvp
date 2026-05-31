/**
 * 属性类型键值
 * 18 种属性对应 dex-bundle.json 中的 attribute key
 */
export type AttributeKey =
  | 'normal' | 'light' | 'fire' | 'water' | 'ice' | 'grass'
  | 'ground' | 'electric' | 'poison' | 'bug' | 'fighting' | 'wing'
  | 'cute' | 'ghost' | 'demon' | 'mechanical' | 'fantasy' | 'dragon'

/** 属性中文名映射 */
export const ATTRIBUTE_NAMES: Record<AttributeKey, string> = {
  normal: '普通', light: '光', fire: '火', water: '水',
  ice: '冰', grass: '草', ground: '地', electric: '电',
  poison: '毒', bug: '虫', fighting: '武', wing: '翼',
  cute: '萌', ghost: '幽', demon: '恶', mechanical: '机械',
  fantasy: '幻', dragon: '龙',
}

/** 属性图标路径（来自 BWIKI） */
export const ATTRIBUTE_ICONS: Record<AttributeKey, string> = {
  normal: '/images/attributes/normal.png',
  light: '/images/attributes/light.png',
  fire: '/images/attributes/fire.png',
  water: '/images/attributes/water.png',
  ice: '/images/attributes/ice.png',
  grass: '/images/attributes/grass.png',
  ground: '/images/attributes/ground.png',
  electric: '/images/attributes/electric.png',
  poison: '/images/attributes/poison.png',
  bug: '/images/attributes/bug.png',
  fighting: '/images/attributes/fighting.png',
  wing: '/images/attributes/wing.png',
  cute: '/images/attributes/cute.png',
  ghost: '/images/attributes/ghost.png',
  demon: '/images/attributes/demon.png',
  mechanical: '/images/attributes/mechanical.png',
  fantasy: '/images/attributes/fantasy.png',
  dragon: '/images/attributes/dragon.png',
}

/** 属性配色方案（前景/背景） */
export const ATTRIBUTE_COLORS: Record<AttributeKey, { color: string; bg: string; text: string }> = {
  normal: { color: '#A8A878', bg: '#F5F5DC', text: '#333' },
  light: { color: '#F8D030', bg: '#FFF8DC', text: '#333' },
  fire: { color: '#F08030', bg: '#FFDAB9', text: '#333' },
  water: { color: '#6890F0', bg: '#B0D4F1', text: '#fff' },
  ice: { color: '#98D8D8', bg: '#D0F0F0', text: '#333' },
  grass: { color: '#78C850', bg: '#C8F0C0', text: '#333' },
  ground: { color: '#E0C068', bg: '#F5E6C8', text: '#333' },
  electric: { color: '#F8D030', bg: '#FFF8DC', text: '#333' },
  poison: { color: '#A040A0', bg: '#E8D0E8', text: '#fff' },
  bug: { color: '#A8B820', bg: '#D8E8A0', text: '#333' },
  fighting: { color: '#C03028', bg: '#F0C0B8', text: '#fff' },
  wing: { color: '#A890F0', bg: '#D8D0F8', text: '#333' },
  cute: { color: '#FF69B4', bg: '#FFE4E8', text: '#333' },
  ghost: { color: '#705898', bg: '#C8B8D8', text: '#fff' },
  demon: { color: '#705848', bg: '#C8B8A8', text: '#fff' },
  mechanical: { color: '#B8A878', bg: '#E8E0C8', text: '#333' },
  fantasy: { color: '#9878F0', bg: '#D8C8F8', text: '#fff' },
  dragon: { color: '#7038F8', bg: '#C8B0F8', text: '#fff' },
}

/**
 * 属性克制矩阵类型
 * 攻击方属性 → 防御方属性 → 倍率
 */
export type TypeChart = Partial<Record<AttributeKey, Partial<Record<AttributeKey, number>>>>

/** 克制倍率语义 */
export const TYPE_EFFECTIVENESS_LABELS: Record<number, { label: string; emoji: string }> = {
  0: { label: '无效', emoji: '×0' },
  0.5: { label: '抵抗', emoji: '×½' },
  1: { label: '普通', emoji: '×1' },
  2: { label: '克制', emoji: '×2' },
}
