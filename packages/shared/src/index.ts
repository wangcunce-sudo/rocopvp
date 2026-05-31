// 统一导出

// Types
export type { AttributeKey } from './types/attribute'
export { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS, ATTRIBUTE_ICONS, TYPE_EFFECTIVENESS_LABELS } from './types/attribute'
export type { ATTRIBUTE_COLORS as AttributeColors } from './types/attribute'

export type { PetStats, IndividualValues, NatureKey, EvolutionInfo, PetSkill, Pet } from './types/pet'
export { NATURE_MODIFIERS } from './types/pet'

export type { SkillCategory, Skill, SkillEffect } from './types/skill'

export type {
  ComputedStats, Buff, Mark, BattleSkillSlot, BattlePet,
  SpeedResult, DamageResult, RoundRecord,
  WeatherType, FieldType,
} from './types/battle'

// Lib
export { getTypeMultiplier, getTypeEffectiveness } from './lib/typeEffect'
export { getNatureMultiplier, calcStat, calcAllStats, calcStatRange, calcAllStatsRange } from './lib/stat'
export type { StatRange, ComputedStatsRange } from './lib/stat'
export { calcDamage, calcStatStageMultiplier, calcDamageFromBattle } from './lib/damage'
export { judgeSpeed } from './lib/speed'
export type { BoostType } from './lib/boost'
export { STAT_BOOST_CONFIG, getBoostStacks, calcBoostMultiplier, getBoostDescription, makeBoostBuff } from './lib/boost'
export { resolveTransmission, resolveMarks, resolveTraitEnergy, resolveRoundEnd } from './lib/battle'
export { reverseCalcDamage, reverseCalcSpeed } from './lib/reverse'

// Data
export { parseDexBundle, filterPets } from './data/dexParser'
export type { ParsedDexBundle, DexBundle, RawAttribute, RawPet, RawSkill } from './data'
export { initImagePathMap, getPetImagePath } from './data/imagePath'
