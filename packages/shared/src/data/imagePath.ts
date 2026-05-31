/**
 * 精灵图片路径工具
 * 图片命名格式：pet-XXXX-YYY.png（4位编号 + 3位形态编号）
 * dex-bundle.json 的 image 字段已包含精确路径，优先使用
 */

/**
 * 将 dex-bundle 中的 image 路径转换为前端可用的 public 路径
 * 输入: "/offline/pets/pet-0001-001.png"
 * 输出: "/images/pets/pet-0001-001.png"
 */
function convertImagePath(rawImage: string): string {
  return rawImage.replace(/^\/offline\/pets\//, '/images/pets/')
}

/**
 * 获取精灵立绘路径
 * @param id  - 精灵ID（仅作为 fallback 使用）
 * @param rawImage - dex-bundle 中的 image 字段（优先使用）
 */
export function getPetImagePath(id: number, rawImage?: string): string {
  // 优先使用 dex-bundle 中的精确图片路径
  if (rawImage) {
    return convertImagePath(rawImage)
  }

  // Fallback: 尝试标准路径
  return `/images/pets/pet-${String(id).padStart(4, '0')}-001.png`
}

/** 批量获取精灵图片路径（按编号） */
export function getPetImagePathBatch(ids: number[], images?: Map<number, string>): Map<number, string> {
  const result = new Map<number, string>()
  for (const id of ids) {
    const rawImage = images?.get(id)
    result.set(id, getPetImagePath(id, rawImage))
  }
  return result
}

/** @deprecated 使用 getPetImagePath(id, rawImage) 替代 */
export function initImagePathMap(_availableImages: string[]) {
  // 保留导出以兼容，但不再需要手动初始化
}
