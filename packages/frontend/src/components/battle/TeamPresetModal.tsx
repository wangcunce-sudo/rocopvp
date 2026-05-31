/**
 * TeamPresetModal.tsx
 * 队伍预设管理弹窗
 * 功能：查看/加载/保存/删除配队预设
 */
import { useState } from 'react'
import { useTeamPresetStore } from '@/store/teamPresetStore'
import type { PlayerPetConfig, EnemyPetConfig } from '@/store/battleStore'

interface TeamPresetModalProps {
  side: 'my' | 'enemy'
  currentPets: (PlayerPetConfig | EnemyPetConfig)[]
  onLoadTeam: (pets: (PlayerPetConfig | EnemyPetConfig)[]) => void
  onClose: () => void
}

export default function TeamPresetModal({
  side, currentPets, onLoadTeam, onClose,
}: TeamPresetModalProps) {
  const { presets, savePreset, deletePreset } = useTeamPresetStore()
  const [saveName, setSaveName] = useState('')
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const sideLabel = side === 'my' ? '我方' : '敌方'
  const sidePresets = presets.filter(p => p.side === side)

  const handleSave = () => {
    if (!saveName.trim()) return
    if (currentPets.length === 0) return
    savePreset(saveName.trim(), side, currentPets)
    setSaveName('')
    setShowSaveForm(false)
  }

  const handleLoad = (pets: (PlayerPetConfig | EnemyPetConfig)[]) => {
    onLoadTeam(pets)
  }

  const handleDelete = (id: string) => {
    if (confirmDeleteId === id) {
      deletePreset(id)
      setConfirmDeleteId(null)
    } else {
      setConfirmDeleteId(id)
    }
  }

  const getPetNames = (pets: (PlayerPetConfig | EnemyPetConfig)[]) => {
    return pets.map(p => p.pet?.nameZh || '未知').join('、')
  }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    return `${d.getMonth()+1}/${d.getDate()} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
        {/* 标题 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">{sideLabel}队伍预设</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* 保存当前队伍 */}
          <div className="bg-blue-50 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700">保存当前队伍</span>
              {!showSaveForm && (
                <button
                  onClick={() => setShowSaveForm(true)}
                  disabled={currentPets.length === 0}
                  className="text-xs px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  保存
                </button>
              )}
            </div>
            {currentPets.length > 0 ? (
              <p className="text-xs text-blue-500 mb-2">
                当前：{getPetNames(currentPets)} ({currentPets.length}/6)
              </p>
            ) : (
              <p className="text-xs text-gray-400">当前队伍为空</p>
            )}
            {showSaveForm && (
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  placeholder="输入预设名称..."
                  value={saveName}
                  onChange={e => setSaveName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSave()}
                  className="flex-1 px-3 py-1.5 border border-blue-200 rounded-lg text-sm outline-none focus:border-blue-400"
                  autoFocus
                />
                <button
                  onClick={handleSave}
                  disabled={!saveName.trim()}
                  className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 disabled:opacity-40"
                >
                  确认
                </button>
                <button
                  onClick={() => { setShowSaveForm(false); setSaveName('') }}
                  className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200"
                >
                  取消
                </button>
              </div>
            )}
          </div>

          {/* 预设列表 */}
          <div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">
              已保存预设
              <span className="ml-1 text-xs text-gray-400">({sidePresets.length} 套)</span>
            </h3>
            {sidePresets.length === 0 ? (
              <div className="text-center py-8 text-gray-300 text-sm">
                暂无保存的队伍预设
              </div>
            ) : (
              <div className="space-y-2">
                {sidePresets.map(preset => (
                  <div key={preset.id} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-800 truncate">{preset.name}</div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {getPetNames(preset.pets)} · {formatDate(preset.createdAt)}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleLoad(preset.pets)}
                          className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs hover:bg-green-600"
                        >
                          导入
                        </button>
                        <button
                          onClick={() => handleDelete(preset.id)}
                          className={`px-3 py-1 rounded-lg text-xs ${
                            confirmDeleteId === preset.id
                              ? 'bg-red-500 text-white hover:bg-red-600'
                              : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                          }`}
                        >
                          {confirmDeleteId === preset.id ? '确认删除' : '删除'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
