/**
 * TeamManagerPage.tsx
 * 独立配队管理页面
 * 功能：查看/导入/保存/删除/重命名配队预设，支持从 battleStore 获取当前队伍
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTeamPresetStore } from '@/store/teamPresetStore'
import { useBattleStore } from '@/store/battleStore'
import type { PlayerPetConfig, EnemyPetConfig } from '@/store/battleStore'
import { getPetImagePath, ATTRIBUTE_NAMES, ATTRIBUTE_COLORS } from '@rocopvp/shared'
import type { AttributeKey } from '@rocopvp/shared'

type SideFilter = 'all' | 'my' | 'enemy'

export default function TeamManagerPage() {
  const navigate = useNavigate()
  const { presets, savePreset, deletePreset, renamePreset } = useTeamPresetStore()
  const { myPets, enemyPets, setMyPets, setEnemyPets } = useBattleStore()

  const [sideFilter, setSideFilter] = useState<SideFilter>('all')
  const [saveName, setSaveName] = useState('')
  const [saveSide, setSaveSide] = useState<'my' | 'enemy'>('my')
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [loadConfirmId, setLoadConfirmId] = useState<string | null>(null)

  const filteredPresets = sideFilter === 'all'
    ? presets
    : presets.filter(p => p.side === sideFilter)

  const getPetNames = (pets: (PlayerPetConfig | EnemyPetConfig)[]) =>
    pets.map(p => p.pet?.nameZh || '未知').join('、')

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    return `${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2,'0')}-${d.getDate().toString().padStart(2,'0')} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`
  }

  const handleSave = () => {
    if (!saveName.trim()) return
    const pets = saveSide === 'my' ? myPets : enemyPets
    if (pets.length === 0) return
    savePreset(saveName.trim(), saveSide, pets)
    setSaveName('')
    setShowSaveForm(false)
  }

  const handleLoad = (id: string) => {
    if (loadConfirmId !== id) {
      setLoadConfirmId(id)
      return
    }
    const preset = presets.find(p => p.id === id)
    if (!preset) return
    if (preset.side === 'my') {
      setMyPets(preset.pets as PlayerPetConfig[])
    } else {
      setEnemyPets(preset.pets as EnemyPetConfig[])
    }
    setLoadConfirmId(null)
  }

  const handleDelete = (id: string) => {
    if (confirmDeleteId === id) {
      deletePreset(id)
      setConfirmDeleteId(null)
    } else {
      setConfirmDeleteId(id)
    }
  }

  const startRename = (id: string, currentName: string) => {
    setEditingId(id)
    setEditName(currentName)
  }

  const confirmRename = () => {
    if (editingId && editName.trim()) {
      renamePreset(editingId, editName.trim())
    }
    setEditingId(null)
    setEditName('')
  }

  const sideLabel = (side: 'my' | 'enemy') => side === 'my' ? '我方' : '敌方'
  const sideColor = (side: 'my' | 'enemy') => side === 'my' ? 'blue' : 'red'

  return (
    <div className="min-h-screen p-4 sm:p-6 max-w-4xl mx-auto">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">配队管理</h1>
          <p className="text-sm text-gray-400 mt-1">管理保存的队伍预设，快速加载到对战模拟</p>
        </div>
        <button
          onClick={() => navigate('/battle')}
          className="px-4 py-2 rounded-xl bg-red-400 text-white font-medium text-sm hover:bg-red-500 transition-colors"
        >
          返回对战
        </button>
      </div>

      {/* 保存当前队伍 */}
      <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-700">保存当前队伍</h2>
          <button
            onClick={() => setShowSaveForm(true)}
            className="px-4 py-1.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
          >
            新建保存
          </button>
        </div>

        {showSaveForm && (
          <div className="bg-blue-50 rounded-xl p-4 mb-3">
            <div className="flex gap-2 mb-2">
              <label className="flex items-center gap-1.5 text-sm">
                <input
                  type="radio"
                  name="saveSide"
                  checked={saveSide === 'my'}
                  onChange={() => setSaveSide('my')}
                  className="text-blue-500"
                />
                <span className="text-blue-700 font-medium">我方 ({myPets.length}/6)</span>
              </label>
              <label className="flex items-center gap-1.5 text-sm">
                <input
                  type="radio"
                  name="saveSide"
                  checked={saveSide === 'enemy'}
                  onChange={() => setSaveSide('enemy')}
                  className="text-red-500"
                />
                <span className="text-red-700 font-medium">敌方 ({enemyPets.length}/6)</span>
              </label>
            </div>
            <div className="text-xs text-gray-500 mb-2">
              当前{sideLabel(saveSide)}：{getPetNames(saveSide === 'my' ? myPets : enemyPets) || '空'}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="输入预设名称..."
                value={saveName}
                onChange={e => setSaveName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400"
                autoFocus
              />
              <button
                onClick={handleSave}
                disabled={!saveName.trim() || (saveSide === 'my' ? myPets.length === 0 : enemyPets.length === 0)}
                className="px-4 py-1.5 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                保存
              </button>
              <button
                onClick={() => { setShowSaveForm(false); setSaveName('') }}
                className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {/* 快速预览当前队伍 */}
        <div className="flex gap-6">
          <div className="flex-1">
            <div className="text-xs font-medium text-blue-600 mb-2">我方队伍</div>
            {myPets.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {myPets.map(p => (
                  <div key={p.pet.id} className="flex items-center gap-1 bg-blue-50 rounded-lg px-2 py-1">
                    <img
                      src={getPetImagePath(p.pet.id, p.pet.image)}
                      alt={p.pet.nameZh}
                      className="w-6 h-6 object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                    <span className="text-xs text-blue-700">{p.pet.nameZh}</span>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-xs text-gray-300">未配置</span>
            )}
          </div>
          <div className="flex-1">
            <div className="text-xs font-medium text-red-600 mb-2">敌方队伍</div>
            {enemyPets.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {enemyPets.map(p => (
                  <div key={p.pet.id} className="flex items-center gap-1 bg-red-50 rounded-lg px-2 py-1">
                    <img
                      src={getPetImagePath(p.pet.id, p.pet.image)}
                      alt={p.pet.nameZh}
                      className="w-6 h-6 object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                    <span className="text-xs text-red-700">{p.pet.nameZh}</span>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-xs text-gray-300">未配置</span>
            )}
          </div>
        </div>
      </div>

      {/* 筛选标签 */}
      <div className="flex items-center gap-2 mb-4">
        {(['all', 'my', 'enemy'] as SideFilter[]).map(f => (
          <button
            key={f}
            onClick={() => setSideFilter(f)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              sideFilter === f
                ? 'bg-gray-800 text-white'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {f === 'all' ? `全部 (${presets.length})` : `${sideLabel(f as 'my' | 'enemy')} (${presets.filter(p => p.side === f).length})`}
          </button>
        ))}
      </div>

      {/* 预设列表 */}
      <div className="space-y-3">
        {filteredPresets.length === 0 ? (
          <div className="text-center py-16 text-gray-300">
            <p className="text-lg mb-2">暂无配队预设</p>
            <p className="text-sm">在对战模拟页面配置队伍后，点击"新建保存"</p>
          </div>
        ) : (
          filteredPresets.map(preset => (
            <div
              key={preset.id}
              className={`bg-white rounded-2xl border-2 p-4 transition-all ${
                preset.side === 'my' ? 'border-blue-100 hover:border-blue-200' : 'border-red-100 hover:border-red-200'
              }`}
            >
              {/* 顶部信息 */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      preset.side === 'my' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {sideLabel(preset.side)}
                    </span>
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
                      <span className="font-bold text-gray-800 truncate">{preset.name}</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">{formatDate(preset.createdAt)}</div>
                </div>

                {/* 操作按钮 */}
                <div className="flex gap-1.5 shrink-0">
                  {editingId === preset.id ? (
                    <>
                      <button onClick={confirmRename} className="px-2.5 py-1 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600">
                        确认
                      </button>
                      <button onClick={() => setEditingId(null)} className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs hover:bg-gray-200">
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleLoad(preset.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                          loadConfirmId === preset.id
                            ? 'bg-green-600 text-white'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                        }`}
                      >
                        {loadConfirmId === preset.id ? '确认加载？' : '加载'}
                      </button>
                      <button
                        onClick={() => startRename(preset.id, preset.name)}
                        className="px-2.5 py-1 bg-gray-50 text-gray-500 rounded-lg text-xs hover:bg-gray-100"
                      >
                        重命名
                      </button>
                      <button
                        onClick={() => handleDelete(preset.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                          confirmDeleteId === preset.id
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500'
                        }`}
                      >
                        {confirmDeleteId === preset.id ? '确认删除？' : '删除'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 精灵列表 */}
              <div className="mt-3 flex gap-2 flex-wrap">
                {preset.pets.map((p, i) => (
                  <div key={i} className={`flex items-center gap-1.5 rounded-lg px-2 py-1 ${
                    preset.side === 'my' ? 'bg-blue-50' : 'bg-red-50'
                  }`}>
                    <img
                      src={getPetImagePath(p.pet.id, p.pet.image)}
                      alt={p.pet.nameZh}
                      className="w-7 h-7 object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                    <div className="text-xs">
                      <span className={`font-medium ${preset.side === 'my' ? 'text-blue-700' : 'text-red-700'}`}>
                        {p.pet.nameZh}
                      </span>
                      <span className="text-gray-400 ml-1">Lv.{p.level}</span>
                    </div>
                    {/* 属性图标 */}
                    {p.pet.attributes.map(attr => (
                      <span
                        key={attr}
                        className="text-[10px] px-1 py-0.5 rounded"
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

              {/* 技能预览 */}
              <div className="mt-2 text-[10px] text-gray-400 flex flex-wrap gap-1">
                {preset.pets.map((p, i) => {
                  const skills = 'selectedSkills' in p ? p.selectedSkills : [...p.knownSkills, ...p.inferredSkills]
                  return (
                    <span key={i} className="bg-gray-50 rounded px-1.5 py-0.5">
                      {p.pet.nameZh}: {skills.join('、') || '无技能'}
                    </span>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
