import { create } from 'zustand'
import type { Pet, Skill, RawAttribute } from '@rocopvp/shared'
import { parseDexBundle, filterPets } from '@rocopvp/shared'
import type { DexBundle } from '@rocopvp/shared'
import type { AttributeKey } from '@rocopvp/shared'

interface DexState {
  pets: Pet[]
  skills: Skill[]
  attributes: RawAttribute[]
  petMap: Map<number, Pet>
  skillMap: Map<string, Skill>
  loaded: boolean
  error: string | null

  /** 加载 dex-bundle.json */
  loadDexBundle: () => Promise<void>
  /** 按条件筛选精灵 */
  getFilteredPets: (options?: {
    query?: string
    attribute?: AttributeKey
    sortBy?: 'id' | 'name' | 'hp' | 'atk' | 'spatk' | 'def' | 'spdef' | 'spd' | 'total'
    sortOrder?: 'asc' | 'desc'
  }) => Pet[]
}

export const useDexStore = create<DexState>((set, get) => ({
  pets: [],
  skills: [],
  attributes: [],
  petMap: new Map(),
  skillMap: new Map(),
  loaded: false,
  error: null,

  loadDexBundle: async () => {
    if (get().loaded) return
    try {
      const res = await fetch('/data/dex-bundle.json')
      if (!res.ok) throw new Error(`Failed to load dex-bundle.json: ${res.status}`)
      const raw: DexBundle = await res.json()
      const parsed = parseDexBundle(raw)
      set({
        ...parsed,
        loaded: true,
        error: null,
      })
    } catch (e) {
      set({ error: (e as Error).message })
    }
  },

  getFilteredPets: (options) => {
    const { pets, loaded } = get()
    if (!loaded) return []
    return filterPets(pets, options)
  },
}))
