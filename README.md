# 洛克王国：世界 — PVP 对战模拟器

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-5-orange)](https://zustand.docs.pmnd.rs/)

《洛克王国：世界》PVP 对战模拟工具，帮助玩家在对战前计算伤害、推测对面配置、分析速度先手、管理增益/减益状态。

> 参考站点：[rocopvp.tzrain.wiki](https://rocopvp.tzrain.wiki/battle)

---

## 目录

- [功能特性](#功能特性)
- [预期构想](#预期构想)
- [技术栈](#技术栈)
- [本地开发](#本地开发)
- [项目结构](#项目结构)
- [核心公式](#核心公式)
- [数据结构](#数据结构)
- [路线图](#路线图)

---

## 功能特性

### 已实现 ✅

| 功能 | 说明 |
|------|------|
| **精灵选择** | 双方各 6 格队伍配置，支持搜索筛选 |
| **队伍预设** | 保存/加载/删除多套配队，localStorage 持久化 |
| **阵容分析** | 打击面覆盖统计 + 队伍弱点分析 |
| **实时伤害预览** | 每个技能下方实时显示对敌方造成的伤害值 |
| **速度判定** | 点选技能后自动计算先手顺序（含先制度） |
| **属性克制分析** | 显示敌方精灵被哪些属性克制（≥2×） |
| **能量/聚能机制** | 每个技能独立能量系统，聚能按钮批量回复 |
| **增益/减益面板** | 双方独立管理 Buff（攻击↑↓、防御↑↓ 等） |
| **印记系统** | 支持光合、毒素、火焰等多种印记状态 |
| **传动模拟** | 传动层数影响技能出手顺序 |
| **回合回退** | 最多 10 步 Undo，随时回溯战场状态 |
| **反推伤害** | 根据已受伤害反推敌方可能的配置 |
| **天气/场地** | 支持雨天、雪天、电气场地等环境效果 |
| **敌方技能推断** | 确认敌方技能后自动推断血脉配置 |

### 对战显示模块

对战区常驻显示，包含：
- 双方精灵信息卡（立绘/HP条/六项面板值）
- 技能栏（属性色块 + 伤害预览 + 能量数字 + 技能描述）
- 速度判定面板（先手顺序可视化）
- 弱点标签（被克制属性，简洁模式）
- 敌方面板值以范围显示（min~max，考虑性格+天赋浮动）

---

## 预期构想

### 短期目标（Next Release）

1. **战斗 Log 记录**
   - 每个回合的操作记录和结果输出
   - 可导出的对战复盘文本

2. **伤害区间计算**
   - 考虑随机因子（0.85~1.0）的伤害范围
   - 显示「最小~最大」区间而非单值

3. **AI 自动配置敌方**
   - 根据我方队伍自动推荐合理的敌方配置
   - 基于常见天梯阵容的匹配算法

4. **技能搜索过滤增强**
   - PetSelectorModal 中按属性/种族值/技能类型过滤
   - 已学技能高亮提示

### 中期目标

5. **账号登录 / 云端保存**
   - 用户系统（GitHub OAuth / 微信登录）
   - 配队云端存储，跨设备同步
   - 配队分享（生成短链接）

6. **多种对战模式模拟**
   - 多次对战的概率统计（胜率/常见结局）
   - 不同配置下的对战树展开

7. **特性效果模拟**
   - 常见特性（顺势而为、坚持不懈、威吓等）的实际效果
   - 特性触发时机和优先级模拟

### 长期目标

8. **移动端适配**
   - 响应式布局，优先适配平板
   - 触控操作优化

9. **战斗回放**
   - 记录并回放整场战斗
   - 逐步动画演示

10. **数据统计面板**
    - 伤害占比、出手次数、技能命中率等统计
    - 对战历史数据分析

---

## 技术栈

| 层次 | 技术 |
|------|------|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 6 |
| 样式 | Tailwind CSS 4 |
| 状态管理 | Zustand 5（`persist` 中间件） |
| 路由 | React Router |
| 数据层 | `@rocopvp/shared`（Monorepo 子包，无 React 依赖） |
| 后端（可选） | Express + TypeScript + Prisma + PostgreSQL |
| 部署 | 腾讯云/阿里云轻量服务器 + Nginx + PM2 |

### Monorepo 结构

```
rocopvp/
├── packages/
│   ├── shared/     # 纯逻辑层：公式、类型、常量
│   ├── frontend/   # React UI
│   └── backend/    # Express API（可选）
├── data/           # 解包数据（dex-bundle.json 等）
├── docs/           # 项目文档
└── deploy/         # 部署脚本
```

---

## 本地开发

### 环境要求

- Node.js ≥ 22
- npm ≥ 10

### 安装依赖

```bash
cd rocopvp
npm install
```

### 启动开发服务器

```bash
npm run dev:frontend
# 访问 http://localhost:5173
```

### 构建生产版本

```bash
npm run build
```

### 数据结构说明

项目使用的解包数据来自《洛克王国：世界》游戏客户端：

| 数据 | 位置 | 状态 |
|------|------|------|
| 489 精灵（去重后 371） | `public/data/dex-bundle.json` | ✅ 完整 |
| 490 技能（中文） | `public/data/dex-bundle.json` | ✅ 完整 |
| 1378 技能（结构化） | `data/SKILL_CONF.json` | 🔄 需关联本地化 |
| 18 属性克制矩阵 | `public/data/dex-bundle.json` | ✅ 完整 |
| 24 种血脉 | `data/PET_BLOOD_CONF.json` | 🔄 需关联本地化 |
| 489 张立绘 | `public/offline/pets/` | ✅ 完整 |

> **注意**：`data/` 目录中的大型 JSON 文件已在 `.gitignore` 中排除，运行时需自行放置。

---

## 核心公式

### 面板计算

```
面板 = round((round(1.1 × (种族值 + 3 × 个体值)) + 10) × 性格修正) + 50
```

### 伤害公式

```
等级系数 = (等级 × 45/100 + 10) / 41   （满级 = 37/41）

伤害 = floor(round(攻击方攻击 × 技能显示威力 × 等级系数) / 防御方防御)
     × 本系加成(×1.25 或 ×1)
     × 属性克制(×0/×0.5/×1/×2/×3)
     × 随机因子(0.85~1.0)
     × 其他乘区（Buff/特性/天气等）
```

### 速度判定

判定顺序：**先制度 > 速度面板 > 随机**

```
judgeSpeed(mySpeed, opSpeed, myPriority?, opPriority?)
```

---

## 数据结构

### PlayerPetConfig（我方精灵配置）

```typescript
interface PlayerPetConfig {
  pet: Pet                // 基础精灵数据
  level: number           // 等级（通常 100）
  nature: NatureKey       // 性格（影响面板修正）
  ivs: IndividualValues  // 个体值（0~31）
  selectedSkills: string[] // 4 个技能名
  bloodline: string | null // 血脉（解锁专属技能）
}
```

### EnemyPetConfig（敌方精灵配置）

```typescript
interface EnemyPetConfig {
  pet: Pet
  level: number
  hpPercent: number       // 当前血量百分比（推测用）
  knownSkills: string[]   // 已确认的技能
  inferredSkills: string[] // 推断的技能
  bloodline: string | null
}
```

### BattlePet（对战中的精灵）

由配置转换而来，包含实时战斗状态：

```typescript
interface BattlePet {
  petId: number
  name: string
  attributes: AttributeKey[]     // 属性（如 ['fire', 'flight']）
  level: number
  nature: NatureKey
  computedStats: ComputedStats  // 计算后的面板数值
  skills: BattleSkillSlot[]     // 4 个技能槽（含能量/传动层数）
  buffs: Buff[]                 // 增益/减益
  marks: Mark[]                 // 印记/状态
  currentHp: number
  maxHp: number
  currentEnergy: number = 10    // 初始能量固定为 10
  bloodline: string | null
}
```

---

## 路线图

- [x] 精灵选择与队伍配置
- [x] 实时伤害预览
- [x] 速度判定系统
- [x] 能量/聚能机制
- [x] Buff/Mark 管理
- [x] 传动模拟
- [x] 回合回退（Undo）
- [x] 队伍预设持久化
- [x] 敌方面板值范围显示
- [ ] 战斗 Log 记录
- [ ] 伤害区间计算（随机因子）
- [ ] AI 自动配置敌方
- [ ] 特性效果模拟
- [ ] 账号系统 / 云端保存
- [ ] 移动端适配
- [ ] 战斗回放

---

## 贡献

本项目为个人开发项目，欢迎 Issue 和 PR。

数据来源：《洛克王国：世界》游戏客户端解包，仅供学习研究使用。

---

## License

MIT
