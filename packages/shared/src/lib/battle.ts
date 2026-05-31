import type { BattlePet, Mark, Buff } from '../types/battle'
import type { Skill } from '../types/skill'

/**
 * 传动结算：相邻传动技能在回合开始时整体后移
 *
 * 规则：
 * - 传动是技能上附加的印记（层数 = 传动层数）
 * - 每回合消耗 1 层传动，触发时该技能及右边所有技能向「技能栏右侧」整体移动一格
 * - 最右侧技能移到聚能位（不占技能栏）
 * - 主轴（第一个技能位）空出后，下次行动从该位开始
 *
 * 返回结算后的技能槽位列表（原地修改 transmissionLayers）
 *
 * @param slots 当前技能槽位
 * @returns 结算后的槽位 + 是否有传动触发
 */
export function resolveTransmission(
  slots: { skill: Skill; transmissionLayers: number }[]
): { triggered: boolean; description: string } {
  // 找出当前有传动层数的技能
  const hasTransmission = slots.filter(s => s.transmissionLayers > 0)
  if (hasTransmission.length === 0) {
    return { triggered: false, description: '无传动技能' }
  }

  // 简化实现：第一个有传动的技能触发
  const firstTx = slots.findIndex(s => s.transmissionLayers > 0)
  if (firstTx === -1) return { triggered: false, description: '无传动技能' }

  const txSkill = slots[firstTx]
  const skillName = txSkill.skill.name
  const layers = txSkill.transmissionLayers

  // 消耗 1 层
  txSkill.transmissionLayers = layers - 1

  // 整体右移：该技能及右侧所有技能向右移动一格
  // 最右侧溢出
  if (firstTx < slots.length - 1) {
    // 从右往左搬
    for (let i = slots.length - 1; i > firstTx; i--) {
      slots[i] = slots[i - 1]
    }
    // firstTx 位变成空（用 null 表示，这里简化为保留原位但标记为「已移动」）
    // 实际游戏中：主轴空出，下次从主轴开始
  }

  const desc = `【传动】${skillName}（剩余${Math.max(0, layers - 1)}层）：技能序列后移`
  return { triggered: true, description: desc }
}

/**
 * 回合结束时的印记结算
 * 光合印记等根据印记层数回复能量
 *
 * @param pet 对战中的精灵
 * @returns 结算日志
 */
export function resolveMarks(pet: BattlePet): string[] {
  const logs: string[] = []
  for (const mark of pet.marks) {
    if (mark.type === 'photosynthesis') {
      // 光合印记：每层回复 5 能量
      const energyGain = mark.stacks * 5
      logs.push(`【光合印记】${pet.name} 回复 ${energyGain} 能量（${mark.stacks}层）`)
      // 实际回复逻辑在 battleStore 中处理
    }
    if (mark.type === 'custom') {
      // 自定义印记
      logs.push(`【印记:${mark.type}】${mark.stacks}层`)
    }
  }
  return logs
}

/**
 * 回合结束时的特性触发判定（简化）
 * 部分特性会在回合结束时回复能量
 */
export function resolveTraitEnergy(pet: BattlePet): number {
  // TODO: 根据特性名判定
  // 例如：「自然回复」特性每回合回 3 能量
  return 0
}

/**
 * 完整的回合结算
 * 按顺序执行：传动 → 能量回复（特性）→ 印记结算 → 技能 CD 减少
 *
 * @param myPet 我方精灵
 * @param enemyPet 敌方精灵
 * @returns 结算日志
 */
export function resolveRoundEnd(
  myPet: BattlePet,
  enemyPet: BattlePet,
): string[] {
  const logs: string[] = []

  // 1. 传动结算（我方）
  const myTx = resolveTransmission(myPet.skills)
  if (myTx.triggered) logs.push(`我方 ${myTx.description}`)

  // 2. 印记结算
  const myMarkLogs = resolveMarks(myPet)
  logs.push(...myMarkLogs.map(l => `我方 ${l}`))

  const enemyMarkLogs = resolveMarks(enemyPet)
  logs.push(...enemyMarkLogs.map(l => `敌方 ${l}`))

  // 3. 特性能量回复
  const myEnergy = resolveTraitEnergy(myPet)
  if (myEnergy > 0) logs.push(`我方 ${myPet.name} 特性回复 ${myEnergy} 能量`)

  const enemyEnergy = resolveTraitEnergy(enemyPet)
  if (enemyEnergy > 0) logs.push(`敌方 ${enemyPet.name} 特性回复 ${enemyEnergy} 能量`)

  return logs
}
