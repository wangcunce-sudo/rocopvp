import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(helmet())
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? 'https://rocopvp.example.com'
    : 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json())

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } })
})

// TODO: 认证路由
// app.use('/api/auth', authRoutes)

// TODO: 配队路由
// app.use('/api/teams', teamRoutes)

// 404
app.use((_req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: '接口不存在' } })
})

// 错误处理
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Server error:', err)
  res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: '服务器内部错误' } })
})

app.listen(PORT, () => {
  console.log(`RocoPVP API server running on http://localhost:${PORT}`)
})

export default app
