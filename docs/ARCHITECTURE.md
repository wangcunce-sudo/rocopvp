# rocopvp 对战模拟器 — 架构文档

> 最后更新：2026-05-30

## 1. 项目结构

```
rocopvp/
├── packages/
│   ├── shared/          # 纯逻辑层（无 React 依赖）
│   │   ├── src/
│   │   │   ├── types/          # 所有类型定义
│   │   │   │   ├── battle.ts    # BattlePet, BattleSkillSlot, SpeedResult, DamageResult
│   │   │   │   ├── pet.ts       # Pet, PetStats, IndividualValues, NatureKey
│   │   │   │   ├── skill.ts     # Skill, SkillCategory
│   │   │   │   └── attribute.ts # AttributeKey, ATTRIBUTE_NAMES, ATTRIBUTE_COLORS
│   │   │   ├── lib/            # 核心计算函数
│   │   │   │   ├── battle.ts    # calcDamageFromBattle()
│   │   │   │   ├── stats.ts     # calcAllStats() — 面板计算
│   │   │   │   ├── speed.ts     # judgeSpeed() — 速度判定
│   │   │   │   ├── damage.ts    # 伤害公式实现
│   │   │   │   ├── transmission.ts # resolveTransmission() — 传动结算
│   │   │   │   └── marks.ts     # resolveMarks() — 印记结算
│   │   │   └── data/           # 静态数据加载
│   │   │       ├── dexBundle.ts  # 加载 dex-bundle.json
│   │   │       └── rawTypes.ts   # 属性克制矩阵
│   │   └── package.json        # exports: ./index.ts
│   │
│   ├── frontend/        # React 前端
│   │   ├── src/
│   │   │   ├── store/          # Zustand stores
│   │   │   │   ├── dexStore.ts   # 图鉴数据（pets, skills, attributes, skillMap）
│   │   │   │   └── battleStore.ts # 对战状态（核心 store）
│   │   │   ├── components/
│   │   │   │   └── battle/      # 对战相关组件
│   │   │   │       ├── BattlePage.tsx       # 主页面（3段式布局）
│   │   │   │       ├── BattleArena.tsx      # 对战面板（精灵卡片+技能+速度）
│   │   │   │       ├── BattlePetCard.tsx    # 精灵信息卡（HP/属性/特性/Buff/Mark）
│   │   │   │       ├── SkillsWithDamage.tsx # 技能栏（实时伤害+聚能+点选）
│   │   │   │       ├── SkillButtonWithDamage.tsx # 单个技能按钮（属性图标+伤害标签）
│   │   │   │       ├── WeaknessTags.tsx     # 弱点分析标签
│   │   │   │       ├── SpeedJudgePanel.tsx # 速度判定面板（内置于 BattleArena）
│   │   │   │       ├── TeamColumn.tsx      # 6格团队纵向面板
│   │   │   │       ├── PetSlot.tsx         # 单个精灵槽（填充/空"+"）
│   │   │   │       ├── PetSelectorModal.tsx # 精灵选择弹窗
│   │   │   │       ├── EnemySkillModal.tsx  # 敌方技能确认弹窗
│   │   │   │       ├── FieldInfo.tsx       # 场地信息（天气/场地/回合）
│   │   │   │       ├── buffs/BuffPanel.tsx     # Buff 管理面板
│   │   │   │       ├── marks/MarkPanel.tsx     # 印记管理面板
│   │   │   │       ├── transmission/TransmissionPanel.tsx # 传动面板
│   │   │   │       └── reverse/ReverseDamagePanel.tsx # 反击伤害面板
│   │   │   └── pages/
│   │   │       └── BattlePage.tsx  # 导出组件（兼做路由页面）
│   │   └── public/data/dex-bundle.json  # 图鉴数据（489精灵+490技能+18属性）
│   └── backend/         # Express 后端 API（可选部署）
│
└── docs/               # 项目文档
    ├── ARCHITECTURE.md  # 本文档
    ├── 设计思路与实现.md
    ├── 面试.md
    ├── 测试.md
    └── 问题.md
```

---

## 2. 数据流

```
dexStore (图鉴数据)
    ↓ loadDexBundle()
pets[], skills[], skillMap, attributes[][]
    ↓ toBattlePet()
BattlePet (对战用精灵对象)
    ↓ calcDamageFromBattle(skill, attacker, defender, buffs, typeChart)
DamageResult { finalDamage, stab, typeMultiplier, ... }
    ↓ judgeSpeed(mySpeed, opSpeed, myPriority, opPriority)
SpeedResult { myFirst, reason, ... }
```

---

## 3. 核心类型

### BattlePet（对战中的精灵）
```typescript
{
  petId: number
  name: string
  attributes: AttributeKey[]    // 属性（如 ['fire','flight']）
  level: number
  nature: NatureKey            // 性格
  computedStats: ComputedStats // 计算后面板（含性格修正）
  traitName: string            // 特性名称
  bloodline: string | null    // 血脉（解锁后获得专属技能）
  skills: BattleSkillSlot[]   // 4个技能槽
  bloodlineSkills: Skill[]     // 血脉解锁技能
  buffs: Buff[]              // 增益/减益
  marks: Mark[]               // 印记
  currentHp: number
  maxHp: number
}
```

### BattleSkillSlot（技能槽）
```typescript
{
  skill: Skill
  currentEnergy: number   // 当前能量
  maxEnergy: number       // 最大能量（= skill.energy）
  transmissionLayers: number // 传动层数
}
```

---

## 4. 组件层次

```
BattlePage（主页面）
├── TeamColumn（我方团队）
│   └── PetSlot × 6
├── TeamColumn（敌方团队）
│   └── PetSlot × 6
│
├── BattleArena（我方对战面板）  ← 当 myBattlePet && enemyBattlePet
│   ├── BattlePetCard（精灵信息卡）
│   ├── SpeedJudgePanel（速度判定，点选技能后自动触发）
│   ├── WeaknessTags（弱点标签）
│   └── SkillsWithDamage（技能栏）
│       └── SkillButtonWithDamage × 4（可点选，再点取消）
│
├── BattleArena（敌方对战面板）
│   └── （同上结构）
│
├── BuffPanel（我方 Buff）
├── BuffPanel（敌方 Buff）
├── MarkPanel（我方印记）
├── MarkPanel（敌方印记）
├── TransmissionPanel（传动面板）
├── ReverseDamagePanel（反击面板）
├── FieldInfo（场地信息）
│
├── PetSelectorModal（精灵选择弹窗）
└── EnemySkillModal（敌方技能确认弹窗）
```

---

## 5. 已实现的战斗机制

### 5.1 伤害计算
- `calcDamageFromBattle()` — 完整伤害公式
- 实时显示：技能栏每个技能下方显示 `Math.floor(finalDamage)`
- 克制标签：`克制`（≥2x）/ `普通`（1x）/ `抵抗`（<1x）

### 5.2 速度判定
- `judgeSpeed(mySpeed, opSpeed, myPriority?, opPriority?)`
- **触发时机**：双方各点选一个技能后自动计算（通过 `selectMySkill` / `selectEnemySkill` 联动）
- 判定顺序：先制度 > 速度面板 > 随机

### 5.3 能量/聚能机制
- 每个技能有 `maxEnergy`（= `skill.energy`）
- **聚能按钮**：点击后该精灵所有技能 `+5` 能量（基础值）
- **特性加成**：特性名含「聚能/能量/充能」时，额外 `+2`
- 能量消耗：`useEnergy(side, skillIndex, amount)`

### 5.4 技能点选/回退
- 点击技能按钮 → 高亮（ring-2 + scale）
- 再点击同一技能 → 取消点选（`selectedSkillIndex → null`）
- 点选后自动触发 `judgeSpeed()` 更新速度判定

### 5.5 血脉（Bloodline）
- 精灵有 `bloodlineSkills`（血脉专属技能）
- 敌方推断：当 `knownSkills` 中包含血脉技能时，自动推断 `bloodline`
- 我方：在 `PlayerPetConfig.bloodline` 中手动指定

### 5.6 传动（Transmission）
- `transmissionLayers`：技能上的传动层数
- 回合开始时自动重排技能顺序（传动高的先行动）
- `resolveTransmission()` 在 `resolveRound()` 中调用

### 5.7 印记（Mark）
- 支持多种印记（光合、毒素、火焰等）
- `resolveMarks()` 在回合结束时结算（如光合印记回复能量）

---

## 6. Zustand Store 接口

### useBattleStore

| 状态/操作 | 说明 |
|---|---|
| `myPets` / `enemyPets` | 配置的精灵列表（最多6只） |
| `myBattlePet` / `enemyBattlePet` | 当前出战精灵（BattlePet） |
| `selectedMySkillIndex` / `selectedEnemySkillIndex` | 当前点选的技能索引（null=未选） |
| `selectMySkill(idx)` / `selectEnemySkill(idx)` | 点选技能（联动速度计算） |
| `gatherEnergy(side)` | 聚能（回复能量，受特性影响） |
| `useEnergy(side, idx, amount)` | 消耗能量 |
| `calculateDamage(...)` | 计算伤害（返回 DamageResult） |
| `calculateSpeed(...)` | 计算速度判定（返回 SpeedResult） |
| `setSkillTransmission(side, idx, layers)` | 设置传动层数 |
| `resolveRound()` | 回合结算（传动+印记+特性） |
| `addBuff` / `removeBuff` | Buff 管理 |
| `addMark` / `removeMark` | 印记管理 |
| `setWeather` / `setField` | 场地设置 |
| `confirmEnemySkill(name)` | 确认敌方技能（加入 knownSkills） |
| `inferEnemyBloodline()` | 推断敌方血脉 |
| `importTeam(side, configs)` | 批量导入团队 |
| `reset()` | 重置所有对战状态 |

---

## 7. 待实现功能（参考 rocopvp.tzrain.wiki）

根据 rocopvp.tzrain.wiki 的功能对比，以下功能尚未实现：

### 高优先级
1. **技能打击面分析** — 分析双方技能的打击面和覆盖度
2. **队伍弱点分析** — 分析整个队伍（6只）的联合弱点
3. **愿力（能量）分析面板** — 可视化能量累积节奏
4. **AI 自动配置敌方** — 根据我方队伍自动推荐敌方配置
5. **战斗 log 记录** — 记录每个回合的操作和结果
6. **伤害区间计算** — 考虑随机因子（0.85~1.0）的伤害范围

### 中优先级
7. **精灵/技能搜索过滤** — PetSelectorModal 中按属性/种族值过滤
8. **保存/加载队伍** — localStorage 或后端持久化
9. **多种ination 模拟** — 多次 ination 的概率计算
10. **特性效果模拟** — 常见特性（如「顺势而为」「坚持不懈」）的实际效果

### 低优先级
11. **移动端适配** — 当前仅 PC 端
12. **战斗回放** — 记录并回放整场战斗
13. **数据统计面板** — 伤害占比、出手次数等

---

## 8. 关键文件速查

| 文件路径 | 说明 |
|---|---|
| `packages/shared/src/lib/damage.ts` | 伤害计算公式实现 |
| `packages/shared/src/lib/speed.ts` | 速度判定逻辑 |
| `packages/shared/src/lib/stats.ts` | 面板计算（种族值→面板） |
| `packages/frontend/src/store/battleStore.ts` | 对战状态管理（核心 store） |
| `packages/frontend/src/components/battle/BattlePage.tsx` | 主页面布局 |
| `packages/frontend/src/components/battle/BattleArena.tsx` | 对战面板 |
| `packages/frontend/src/components/battle/SkillsWithDamage.tsx` | 技能栏（含实时伤害） |
| `public/data/dex-bundle.json` | 图鉴数据（489精灵+490技能） |

---

## 9. 常见开发任务

### 添加新 Buff 类型
1. 在 `types/battle.ts` 的 `Buff` 接口中确认字段
2. 在 `battleStore.ts` 的 `addBuff` 中实现效果
3. 在 `BattlePetCard.tsx` 中渲染 Buff 标签

### 修改伤害公式
1. 修改 `packages/shared/src/lib/damage.ts`
2. 同步更新 `calcDamageFromBattle()` 的调用处
3. 在 `SkillsWithDamage.tsx` 中验证显示

### 添加新组件到 BattlePage
1. 在 `components/battle/` 下创建组件
2. 在 `BattlePage.tsx` 的对应 section 中引入
3. 更新本文档的「组件层次」章节
