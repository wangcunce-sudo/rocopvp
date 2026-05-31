import type { AttributeKey } from './attribute'

/** 技能类别 */
export type SkillCategory = '物攻' | '魔攻' | '防御' | '状态'

/** 技能数据（对应 dex-bundle.json 中的条目，合并 SKILL_CONF 后的字段） */
export interface Skill {
  id: string
  name: string
  attribute: AttributeKey
  category: SkillCategory
  power: number
  energy: number       // 能量消耗
  pp?: number          // 最大使用次数（来自 SKILL_CONF）
  accuracy?: number    // 命中率 0-100（来自 SKILL_CONF，hit_para/100）
  priority?: number    // 先制度（来自 SKILL_CONF，skill_priority）
  cooldown?: number    // 冷却回合数（来自 SKILL_CONF，cd_round）
  effect?: string      // 效果描述
  effectId?: number    // 效果 ID（来自 SKILL_CONF）
  description?: string // 详细描述
}

/** 技能效果类型（用于结构化解析） */
export interface SkillEffect {
  id: number
  type: 'damage' | 'buff' | 'debuff' | 'heal' | 'status' | 'special'
  params: Record<string, unknown>
}
