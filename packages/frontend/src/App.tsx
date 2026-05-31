import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { useDexStore } from './store/dexStore'
import { lazy, Suspense } from 'react'

// 懒加载页面
const DexPage = lazy(() => import('./pages/DexPage'))
const BattlePage = lazy(() => import('./pages/BattlePage'))
const TeamManagerPage = lazy(() => import('./pages/TeamManagerPage'))

function LoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-orange-300 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-sm text-gray-400">加载中...</p>
      </div>
    </div>
  )
}

function HomePage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
        RocoPVP
      </h1>
      <p className="text-lg text-gray-500 mb-2">洛克王国：世界 PVP 对战模拟器</p>
      <p className="text-sm text-gray-400 mb-8">同步游戏操作 / 计算伤害 / 推测配置</p>
      <div className="flex gap-4">
        <Link
          to="/battle"
          className="px-6 py-3 bg-red-400 text-white rounded-xl font-bold hover:bg-red-500 transition-colors shadow-lg shadow-red-200"
        >
          开始对战模拟
        </Link>
        <Link
          to="/dex/pets"
          className="px-6 py-3 bg-blue-400 text-white rounded-xl font-bold hover:bg-blue-500 transition-colors shadow-lg shadow-blue-200"
        >
          精灵图鉴
        </Link>
      </div>
    </div>
  )
}

function AboutPage() {
  return (
    <div className="min-h-screen p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">关于 RocoPVP</h1>
      <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
        <h2 className="text-lg font-bold">伤害计算公式</h2>
        <pre className="bg-gray-50 p-4 rounded-xl text-sm overflow-x-auto border border-gray-100">
{`面板 = round((round(1.1 x (种族值 + 3 x 个体值)) + 10) x 性格修正) + 50
等级系数 = (等级 x 45/100 + 10) / 41
显示威力 = round(有效威力 x 本系 x 克制 x 攻防等级)
伤害 = floor(round(攻击 x 显示威力 x 等级系数) / 防御) x 连击 x 减伤`}
        </pre>
        <h2 className="text-lg font-bold mt-6">数据来源</h2>
        <ul className="list-disc pl-6 space-y-1 text-gray-600">
          <li>RocoDex (MIT) - 精灵/技能基础数据</li>
          <li>Roco-Kingdom-World-Data - 游戏解包数据（命中率/先制度）</li>
          <li>rocopvp.tzrain.wiki - 伤害公式验证</li>
          <li>BWIKI - S2 赛季数据补充</li>
        </ul>
        <h2 className="text-lg font-bold mt-6">数据验证</h2>
        <p className="text-gray-600">
          以迪莫（NO.001）为对象，交叉对比 dex-bundle.json 与 rocopvp.tzrain.wiki：
        </p>
        <ul className="list-disc pl-6 space-y-1 text-gray-600">
          <li>种族值：7/7 100% 一致</li>
          <li>技能数据：136/136 99.3%（漫反射属性标记差异）</li>
          <li>伤害公式：完全匹配（岚鸟扇风打奇丽花=332伤害）</li>
          <li>血脉技能：42/42 100%</li>
        </ul>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#fef7ed]">
        {/* 顶部导航 */}
        <nav className="bg-white/80 backdrop-blur-sm border-b border-orange-100 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
            <Link to="/" className="text-xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
              RocoPVP
            </Link>
            <div className="flex gap-6 text-sm font-medium">
              <NavLink to="/battle">对战模拟</NavLink>
              <NavLink to="/teams">配队管理</NavLink>
              <NavLink to="/dex/pets">精灵图鉴</NavLink>
              <NavLink to="/about">关于</NavLink>
            </div>
          </div>
        </nav>

        {/* 路由 */}
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/battle" element={<BattlePage />} />
            <Route path="/teams" element={<TeamManagerPage />} />
            <Route path="/dex/pets" element={<DexPage />} />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </Suspense>
      </div>
    </BrowserRouter>
  )
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="text-gray-500 hover:text-red-400 transition-colors relative group"
    >
      {children}
      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-400 group-hover:w-full transition-all" />
    </Link>
  )
}
