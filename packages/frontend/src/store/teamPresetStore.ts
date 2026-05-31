/**
 * teamPresetStore.ts
 * 队伍预设存储（localStorage 持久化）
 * 支持保存/加载/删除多套配队
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlayerPetConfig, EnemyPetConfig } from './battleStore'

export interface TeamPreset {
  id: string
  name: string
  side: 'my' | 'enemy'
  pets: (PlayerPetConfig | EnemyPetConfig)[]
  createdAt: number
}

interface TeamPresetState {
  presets: TeamPreset[]
  savePreset: (name: string, side: 'my' | 'enemy', pets: (PlayerPetConfig | EnemyPetConfig)[]) => void
  deletePreset: (id: string) => void
  renamePreset: (id: string, name: string) => void
}

export const useTeamPresetStore = create<TeamPresetState>()(
  persist(
    (set, get) => ({
      presets: [],

      savePreset: (name, side, pets) => {
        const preset: TeamPreset = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name,
          side,
          pets: JSON.parse(JSON.stringify(pets)), // 深拷贝
          createdAt: Date.now(),
        }
        set({ presets: [...get().presets, preset] })
      },

      deletePreset: (id) => {
        set({ presets: get().presets.filter(p => p.id !== id) })
      },

      renamePreset: (id, name) => {
        set({
          presets: get().presets.map(p =>
            p.id === id ? { ...p, name } : p
          ),
        })
      },
    }),
    {
      name: 'rocopvp-team-presets',
    }
  )
)
