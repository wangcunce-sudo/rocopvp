/**
 * TeamPresetPanel.tsx
 * 内联配队管理面板 - 嵌入在 BattlePage 的团队设置区域
 * 支持：保存当前队伍、加载预设（替换/追加）、重命名、删除
 */
import { useState } from 'react'
import { useTeamPresetStore } from '@/store/teamPresetStore'
import { useBattleStore } from '@/store/battleStore'
import type { PlayerPetConfig, EnemyPetConfig } from '@/store/battleStore'
import { getPetImagePath, ATTRIBUTE_NAMES, ATTRIBUTE_COLORS } from '@rocopvp/shared'
import type { AttributeKey } from '@rocopvp/shared'

interface TeamPresetPanelProps {
  /** 当前显示的方（只展示对应方的预设） */
  side: 'my' | 'enemy'
  onClose: () => void
}

export default function TeamPresetPanel({ side, onClose }: TeamPresetPanelProps) {
  const { presets, savePreset, deletePreset, renamePreset } = useTeamPresetStore()
  const { myPets, enemyPets, setMyPets, setEnemyPets } = useBattleStore()

  const [activeTab, setActiveTab] = useState<'load' | 'save'>('load')
  const [saveName, setSaveName] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  // 只显示当前方的预设
  const filteredPresets = presets.filter(p => p.side === side)
  const currentPets = side === 'my' ? myPets : enemyPets
  const themeColor = side === 'my' ? 'blue' : 'red'

  const handleSave = () => {
    if (!saveName.trim() || currentPets.length === 0) return
    savePreset(saveName.trim(), side, currentPets)
    setSaveName('')
    setActiveTab('load')
  }

  const handleLoad = (id: string, mode: 'replace' | 'append') => {
    const preset = presets.find(p => p.id === id)
    if (!preset) return
    if (preset.side === 'my') {
      const incoming = preset.pets as PlayerPetConfig[]
      if (mode === 'replace') {
        setMyPets(incoming)
      } else {
        const merged = [...myPets, ...incoming].slice(0, 6)
        setMyPets(merged)
      }
    } else {
      const incoming = preset.pets as EnemyPetConfig[]
      if (mode === 'replace') {
        setEnemyPets(incoming)
      } else {
        const merged = [...enemyPets, ...incoming].slice(0, 6)
        setEnemyPets(merged)
      }
    }
    onClose()
  }

  const handleDelete = (id: string) => {
    if (confirmDeleteId === id) {
      deletePreset(id)
      setConfirmDeleteId(null)
    } else {
      setConfirmDeleteId(id)
      setTimeout(() => setConfirmDeleteId(null), 3000)
    }
  }

  const confirmRename = () => {
    if (editingId && editName.trim()) {
      renamePreset(editingId, editName.trim())
    }
    setEditingId(null)
    setEditName('')
  }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }

  const borderColor = themeColor === 'blue' ? 'border-blue-200' : 'border-red-200'
  const tabActiveClass = themeColor === 'blue' ? 'bg-blue-500 text-white' : 'bg-red-500 text-white'
  const btnPrimaryClass = themeColor === 'blue'
    ? 'bg-blue-500 text-white hover:bg-blue-600'
    : 'bg-red-500 text-white hover:bg-red-600'

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div
        className={`bg-white rounded-2xl shadow-2xl w-96 max-h-[80vh] overflow-hidden border-2 ${borderColor}`}
        onClick={e => e.stopPropagation()}
      >
        {/* 标题栏 */}
        <div className={`flex items-center justify-between px-4 py-3 border-b ${borderColor}`}>
          <h3 className="font-bold text-gray-800">
            {side === 'my' ? '我方' : '敌方'}配队管理
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
        </div>

        {/* Tab 切换 */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('load')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              activeTab === 'load' ? tabActiveClass : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            加载配队 ({filteredPresets.length})
          </button>
          <button
            onClick={() => setActiveTab('save')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              activeTab === 'save' ? tabActiveClass : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            保存当前
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(80vh-120px)]">
          {/* 加载 Tab */}
          {activeTab === 'load' && (
            <div className="p-3 space-y-2">
              {filteredPresets.length === 0 ? (
                <div className="text-center py-12 text-gray-300">
                  <p className="text-sm">暂无保存的配队</p>
                  <button
                    onClick={() => setActiveTab('save')}
                    className="mt-2 text-xs text-blue-400 hover:underline"
                  >
                    点击保存当前队伍 →
                  </button>
                </div>
              ) : (
                filteredPresets.map(preset => (
                  <div
                    key={preset.id}
                    className={`rounded-xl border p-3 ${borderColor} hover:shadow-sm transition-shadow`}
                  >
                    {/* 预设名称行 */}
                    <div className="flex items-center gap-2 mb-2">
                      {editingId === preset.id ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') confirmRename()
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                          className="flex-1 px-2 py-0.5 border border-gray-200 rounded text-sm outline-none focus:border-blue-400"
                          autoFocus
                        />
                      ) : (
                        <span className="flex-1 font-semibold text-sm text-gray-800">{preset.name}</span>
                      )}
                      <span className="text-[10px] text-gray-400">{formatDate(preset.createdAt)}</span>
                    </div>

                    {/* 精灵缩略图 */}
                    <div className="flex gap-1 flex-wrap mb-2">
                      {preset.pets.map((p, i) => (
                        <div key={i} className="flex items-center gap-1 bg-gray-50 rounded px-1.5 py-0.5">
                          <img
                            src={getPetImagePath(p.pet.id, p.pet.image)}
                            alt={p.pet.nameZh}
                            className="w-5 h-5 object-contain"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                          />
                          <span className="text-[10px] text-gray-600">{p.pet.nameZh}</span>
                          {p.pet.attributes.slice(0, 1).map(attr => (
                            <span
                              key={attr}
                              className="text-[9px] px-1 rounded"
                              style={{
                                backgroundColor: ATTRIBUTE_COLORS[attr as AttributeKey]?.bg || '#eee',
                                color: ATTRIBUTE_COLORS[attr as AttributeKey]?.text || '#333',
                              }}
                            >
                              {ATTRIBUTE_NAMES[attr as AttributeKey]}
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>

                    {/* 操作按钮 */}
                    {editingId === preset.id ? (
                      <div className="flex gap-1.5">
                        <button onClick={confirmRename} className="px-2.5 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600">确认</button>
                        <button onClick={() => setEditingId(null)} className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded text-xs hover:bg-gray-200">取消</button>
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleLoad(preset.id, 'replace')}
                          className={`flex-1 py-1 rounded text-xs font-medium ${btnPrimaryClass} transition-colors`}
                        >
                          替换导入
                        </button>
                        <button
                          onClick={() => handleLoad(preset.id, 'append')}
                          className="flex-1 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                          追加
                        </button>
                        <button
                          onClick={() => { setEditingId(preset.id); setEditName(preset.name) }}
                          className="px-2 py-1 rounded text-xs bg-gray-50 text-gray-400 hover:bg-gray-100"
                          title="重命名"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleDelete(preset.id)}
                          className={`px-2 py-1 rounded text-xs transition-colors ${
                            confirmDeleteId === preset.id
                              ? 'bg-red-500 text-white'
                              : 'bg-gray-50 text-gray-400 hover:text-red-400'
                          }`}
                          title={confirmDeleteId === preset.id ? '再次点击确认删除' : '删除'}
                        >
                          {confirmDeleteId === preset.id ? '确认?' : '✕'}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* 保存 Tab */}
          {activeTab === 'save' && (
            <div className="p-4">
              {/* 当前队伍预览 */}
              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">当前{side === 'my' ? '我方' : '敌方'}队伍 ({currentPets.length}/6)</p>
                {currentPets.length > 0 ? (
                  <div className="flex gap-1.5 flex-wrap">
                    {currentPets.map((p, i) => (
                      <div key={i} className={`flex items-center gap-1 rounded-lg px-2 py-1 ${
                        themeColor === 'blue' ? 'bg-blue-50' : 'bg-red-50'
                      }`}>
                        <img
                          src={getPetImagePath(p.pet.id, p.pet.image)}
                          alt={p.pet.nameZh}
                          className="w-6 h-6 object-contain"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                        <span className={`text-xs font-medium ${themeColor === 'blue' ? 'text-blue-700' : 'text-red-700'}`}>
                          {p.pet.nameZh}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-300">队伍为空，请先添加精灵</p>
                )}
              </div>

              {/* 保存表单 */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="输入配队名称..."
                  value={saveName}
                  onChange={e => setSaveName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSave()}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-400"
                  autoFocus
                  maxLength={20}
                />
                <button
                  onClick={handleSave}
                  disabled={!saveName.trim() || currentPets.length === 0}
                  className={`px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${btnPrimaryClass}`}
                >
                  保存
                </button>
              </div>
              {currentPets.length === 0 && (
                <p className="text-xs text-red-400 mt-1">当前队伍为空，无法保存</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
