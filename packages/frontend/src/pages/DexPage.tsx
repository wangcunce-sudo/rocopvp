import { useDexStore } from '../store/dexStore'
import { useState, useEffect, useMemo } from 'react'
import type { Pet, AttributeKey } from '@rocopvp/shared'
import { ATTRIBUTE_NAMES, ATTRIBUTE_COLORS } from '@rocopvp/shared'
import PetCard from '../components/dex/PetCard'
import PetDetail from '../components/dex/PetDetail'
import AttributeFilter from '../components/dex/AttributeFilter'

export default function DexPage() {
  const { loaded, loadDexBundle, pets } = useDexStore()
  const [query, setQuery] = useState('')
  const [selectedAttr, setSelectedAttr] = useState<AttributeKey | null>(null)
  const [sortBy, setSortBy] = useState<string>('id')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)

  useEffect(() => {
    if (!loaded) loadDexBundle()
  }, [loaded, loadDexBundle])

  // 筛选和排序
  const filteredPets = useMemo(() => {
    let result = [...pets]

    if (query) {
      const q = query.toLowerCase()
      result = result.filter(p =>
        p.nameZh.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        String(p.id).includes(q)
      )
    }

    if (selectedAttr) {
      result = result.filter(p => p.attributes.includes(selectedAttr))
    }

    // 排序
    const dir = sortOrder === 'desc' ? -1 : 1
    const sortMap: Record<string, (p: Pet) => number> = {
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
    const fn = sortMap[sortBy]
    if (fn) result.sort((a, b) => (fn(a) - fn(b)) * dir)

    return result
  }, [pets, query, selectedAttr, sortBy, sortOrder])

  if (!loaded) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-orange-300 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-gray-400">加载精灵数据...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* 标题 */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-800">精灵图鉴</h1>
          <p className="text-sm text-gray-400 mt-1">
            共 {pets.length} 只精灵 · 已筛选 {filteredPets.length} 只
          </p>
        </div>

        {/* 搜索和筛选栏 */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-4 space-y-3">
          {/* 搜索框 + 排序 */}
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="搜索精灵名称、编号..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-300 transition-colors"
              autoFocus
            />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-300"
            >
              <option value="id">编号</option>
              <option value="name">名称</option>
              <option value="hp">HP</option>
              <option value="atk">物攻</option>
              <option value="spatk">魔攻</option>
              <option value="def">物防</option>
              <option value="spdef">魔防</option>
              <option value="spd">速度</option>
              <option value="total">总和</option>
            </select>
            <button
              onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 transition-colors"
              title={sortOrder === 'asc' ? '升序' : '降序'}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>

          {/* 属性筛选 */}
          <AttributeFilter
            selected={selectedAttr}
            onSelect={setSelectedAttr}
          />
        </div>

        {/* 精灵网格 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredPets.map(pet => (
            <PetCard
              key={pet.id}
              pet={pet}
              onClick={() => setSelectedPet(pet)}
            />
          ))}
        </div>

        {filteredPets.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p>没有找到匹配的精灵</p>
          </div>
        )}
      </div>

      {/* 精灵详情弹窗 */}
      <PetDetail
        pet={selectedPet}
        open={!!selectedPet}
        onClose={() => setSelectedPet(null)}
      />
    </div>
  )
}
