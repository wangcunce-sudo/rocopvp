import type { SpeedResult } from '../types/battle'

/**
 * 速度判定
 *
 * 先判定先制度（priority 高者先手），
 * 先制度相同时比较速度面板值，速度相同随机。
 *
 * @param mySpeed 我方速度面板值
 * @param enemySpeed 对方速度面板值
 * @param myPriority 我方技能先制度
 * @param enemyPriority 对方技能先制度
 * @returns 速度判定结果
 */
export function judgeSpeed(
  mySpeed: number,
  enemySpeed: number,
  myPriority: number = 0,
  enemyPriority: number = 0,
): SpeedResult {
  // 先制度高者先手
  if (myPriority > enemyPriority) {
    return {
      mySpeed, enemySpeed,
      myPriority, enemyPriority,
      myFirst: true,
      reason: '我方技能先制度更高',
    }
  }
  if (enemyPriority > myPriority) {
    return {
      mySpeed, enemySpeed,
      myPriority, enemyPriority,
      myFirst: false,
      reason: '对方技能先制度更高',
    }
  }

  // 先制度相同，比速度
  if (mySpeed > enemySpeed) {
    return {
      mySpeed, enemySpeed,
      myPriority, enemyPriority,
      myFirst: true,
      reason: `我方速度更快 (${mySpeed} > ${enemySpeed})`,
    }
  }
  if (enemySpeed > mySpeed) {
    return {
      mySpeed, enemySpeed,
      myPriority, enemyPriority,
      myFirst: false,
      reason: `对方速度更快 (${enemySpeed} > ${mySpeed})`,
    }
  }

  // 速度相同，随机
  const myFirst = Math.random() > 0.5
  return {
    mySpeed, enemySpeed,
    myPriority, enemyPriority,
    myFirst,
    reason: `速度相同 (${mySpeed})，随机判定`,
  }
}
