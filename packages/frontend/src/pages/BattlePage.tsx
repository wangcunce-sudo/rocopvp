import { useState, useEffect } from 'react'
import { useDexStore } from '@/store/dexStore'
import { useBattleStore } from '@/store/battleStore'
import type { PlayerPetConfig, EnemyPetConfig } from '@/store/battleStore'
import type { Skill } from '@rocopvp/shared'
import TeamColumn from '@/components/battle/TeamColumn'
import TeamAnalysisPanel from '@/components/battle/TeamAnalysisPanel'
import BattleArena from '@/components/battle/BattleArena'
import PetSelectorModal from '@/components/battle/PetSelectorModal'
import TransmissionPanel from '@/components/battle/transmission/TransmissionPanel'
import ReverseDamagePanel from '@/components/battle/reverse/ReverseDamagePanel'
import EnemySkillModal from '@/components/battle/EnemySkillModal'
import FieldInfo from '@/components/battle/FieldInfo'
import TeamPresetPanel from '@/components/battle/TeamPresetPanel'

export default function BattlePage() {
  const { loaded, loadDexBundle, pets, skillMap } = useDexStore()
  const {
    myPets, myActiveIndex, myBattlePet,
    enemyPets, enemyActiveIndex, enemyBattlePet,
    round, reset, weather, field, undoStack,
    selectedMySkillIndex, selectedEnemySkillIndex,
    selectMySkill, selectEnemySkill,
    setMyPets, setMyActive,
    setEnemyPets, setEnemyActive,
    removePet, undoRound,
    setWeather, setField,
  } = useBattleStore()

  // Modal 状态
  const [showPetSelector, setShowPetSelector] = useState(false)
  const [selectorSide, setSelectorSide] = useState<'my' | 'enemy'>('my')
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [showEnemySkill, setShowEnemySkill] = useState(false)
  // 配队面板：null=隐藏，'my'=我方，'enemy'=敌方
  const [showPresetPanel, setShowPresetPanel] = useState<'my' | 'enemy' | null>(null)

  useEffect(() => {
    if (!loaded) loadDexBundle()
  }, [loaded, loadDexBundle])

  // ========== 团队设置回调 ==========

  const handleSlotClick = (side: 'my' | 'enemy', index: number) => {
    if (side === 'my') {
      if (myPets[index]) {
        setMyActive(index)
      } else {
        setSelectorSide(side)
        setEditIndex(index)
        setShowPetSelector(true)
      }
    } else {
      if (enemyPets[index]) {
        setEnemyActive(index)
      } else {
        setSelectorSide(side)
        setEditIndex(index)
        setShowPetSelector(true)
      }
    }
  }

  const handleAddPet = (side: 'my' | 'enemy') => {
    setSelectorSide(side)
    setEditIndex(null)
    setShowPetSelector(true)
  }

  const handleRemovePet = (side: 'my' | 'enemy', index: number) => {
    removePet(side, index)
  }

  const handleOpenTeamPreset = (side: 'my' | 'enemy') => {
    setShowPresetPanel(side)
  }

  const handlePetSelect = (config: PlayerPetConfig) => {
    try {
      if (selectorSide === 'my') {
        const effectiveEditIndex =
          editIndex !== null && editIndex < myPets.length ? editIndex : null
        const newPets = effectiveEditIndex !== null
          ? myPets.map((p, i) => (i === effectiveEditIndex ? config : p))
          : [...myPets, config]
        setMyPets(newPets)
      } else {
        const ec: EnemyPetConfig = {
          pet: config.pet,
          level: config.level,
          hpPercent: 100,
          currentHp: 0,
          maxHp: 0,
          knownSkills: config.selectedSkills,
          inferredSkills: [],
          bloodline: config.bloodline,
        }
        const effectiveEditIndex =
          editIndex !== null && editIndex < enemyPets.length ? editIndex : null
        const newPets = effectiveEditIndex !== null
          ? enemyPets.map((p, i) => (i === effectiveEditIndex ? ec : p))
          : [...enemyPets, ec]
        setEnemyPets(newPets)
      }
      setShowPetSelector(false)
      setEditIndex(null)
    } catch (err) {
      console.error('[BattlePage] handlePetSelect error:', err)
    }
  }

  // ========== 渲染 ==========

  return (
    <div className="min-h-screen p-4 sm:p-6 max-w-7xl mx-auto">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">PVP 对战模拟</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">回合 {round}</span>
          <button
            onClick={undoRound}
            disabled={undoStack.length === 0}
            title="回退到上一回合"
            className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-sm hover:bg-amber-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ↩ 回退
          </button>
          <button
            onClick={reset}
            className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-sm hover:bg-gray-200 transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      {loaded ? (
        <div className="space-y-6">
          {/* ========== 阶段2: 团队设置区域 ========== */}
          <section>
            <h2 className="text-lg font-bold text-gray-700 mb-3">团队设置</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <TeamColumn
                  side="my"
                  pets={myPets}
                  activeIndex={myActiveIndex}
                  skillMap={skillMap}
                  onSlotClick={(index) => handleSlotClick('my', index)}
                  onAddPet={() => handleAddPet('my')}
                  onRemovePet={(index) => handleRemovePet('my', index)}
                  onOpenTeamPreset={() => handleOpenTeamPreset('my')}
                />
                <TeamAnalysisPanel side="my" pets={myPets} skillMap={skillMap} />
              </div>
              <div className="space-y-3">
                <TeamColumn
                  side="enemy"
                  pets={enemyPets}
                  activeIndex={enemyActiveIndex}
                  skillMap={skillMap}
                  onSlotClick={(index) => handleSlotClick('enemy', index)}
                  onAddPet={() => handleAddPet('enemy')}
                  onRemovePet={(index) => handleRemovePet('enemy', index)}
                  onOpenTeamPreset={() => handleOpenTeamPreset('enemy')}
                />
                <TeamAnalysisPanel side="enemy" pets={enemyPets} skillMap={skillMap} />
              </div>
            </div>
          </section>

          {/* ========== 阶段2: 对战显示区域（常驻） ========== */}
          <section>
            <h2 className="text-lg font-bold text-gray-700 mb-3">对战显示</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BattleArena
                side="my" pet={myBattlePet ?? null} opponent={enemyBattlePet ?? null}
                selectedSkillIndex={selectedMySkillIndex}
                onSelectSkill={selectMySkill}
                onOpenEnemySkillModal={() => setShowEnemySkill(true)}
              />
              <BattleArena
                side="enemy" pet={enemyBattlePet ?? null} opponent={myBattlePet ?? null}
                selectedSkillIndex={selectedEnemySkillIndex}
                onSelectSkill={selectEnemySkill}
                onOpenEnemySkillModal={() => setShowEnemySkill(true)}
              />
            </div>
          </section>

          {/* ========== 阶段3: 功能面板区域 ========== */}
          <section>
            <h2 className="text-lg font-bold text-gray-700 mb-3">功能面板</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <TransmissionPanel
                myPet={myBattlePet}
                enemyPet={enemyBattlePet}
                onMySkillTransmissionChange={(idx, layers) =>
                  useBattleStore.getState().setSkillTransmission('my', idx, layers)
                }
                onNextRound={() => useBattleStore.getState().nextRound()}
                round={round}
              />
              <ReverseDamagePanel
                myPet={myBattlePet}
                enemyPet={enemyBattlePet}
                selectedSkillName={null}
                onReverseResult={(r) => console.log('reverse result:', r)}
              />
              <FieldInfo
                round={round}
                weather={weather}
                field={field}
                onWeatherChange={setWeather}
                onFieldChange={setField}
              />
            </div>
          </section>
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-sm">正在加载数据...</p>
        </div>
      )}

      {/* ========== 配队管理面板 ========== */}
      {showPresetPanel && (
        <TeamPresetPanel
          side={showPresetPanel}
          onClose={() => setShowPresetPanel(null)}
        />
      )}

      {showPetSelector && (
        <PetSelectorModal
          side={selectorSide}
          pets={pets}
          skillMap={skillMap}
          onSelect={handlePetSelect}
          onClose={() => { setShowPetSelector(false); setEditIndex(null) }}
        />
      )}

      {showEnemySkill && enemyBattlePet && (
        <EnemySkillModal
          pet={{ id: enemyBattlePet.petId, nameZh: enemyBattlePet.name, skills: enemyBattlePet.skills.map(s => s.skill.name), bloodlineSkills: enemyBattlePet.bloodlineSkills } as any}
          knownSkills={enemyPets[enemyActiveIndex]?.knownSkills || []}
          skillMap={skillMap}
          onConfirm={(name) => {
            useBattleStore.getState().confirmEnemySkill(name)
            setShowEnemySkill(false)
          }}
          onClose={() => setShowEnemySkill(false)}
        />
      )}
    </div>
  )
}
