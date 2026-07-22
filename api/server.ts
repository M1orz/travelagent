import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth'
import adminRoutes from './routes/admin'
import tripRoutes from './routes/trips'
import {
  initDatabase,
  saveUser,
  findUserByEmail,
  getAllUsers,
  generateUUID,
  getCurrentTime,
} from './database'
import bcrypt from 'bcryptjs'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

// 创建 Express 应用
const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())

// 初始化数据库(执行建表迁移)
initDatabase()

// 从旧 users.json 迁移数据到 SQLite
function migrateUsersFromJson() {
  const usersFile = join(process.cwd(), 'data', 'users.json')
  if (!existsSync(usersFile)) {
    return
  }

  try {
    const legacyUsers = JSON.parse(readFileSync(usersFile, 'utf-8')) as any[]
    if (!Array.isArray(legacyUsers) || legacyUsers.length === 0) {
      return
    }

    // 仅迁移 SQLite 中尚不存在的用户
    let migratedCount = 0
    for (const u of legacyUsers) {
      const exists = findUserByEmail(u.email)
      if (exists) continue
      saveUser({
        id: u.id || generateUUID(),
        username: u.username,
        email: u.email,
        password_hash: u.password_hash,
        created_at: u.created_at || getCurrentTime(),
        updated_at: u.updated_at || getCurrentTime(),
      })
      migratedCount++
    }

    if (migratedCount > 0) {
      console.log(`📦 已从 users.json 迁移 ${migratedCount} 个用户到 SQLite`)
    }
  } catch (error) {
    console.error('迁移 users.json 失败:', error)
  }
}

// 初始化管理员账号
async function initializeAdminUser() {
  try {
    const adminEmail = 'admin@example.com'
    const existingAdmin = findUserByEmail(adminEmail)

    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash('admin123', 10)
      saveUser({
        id: generateUUID(),
        username: 'admin',
        email: adminEmail,
        password_hash: passwordHash,
        created_at: getCurrentTime(),
        updated_at: getCurrentTime(),
      })
      console.log('✅ 管理员账号已创建')
      console.log('   用户名: admin')
      console.log('   邮箱: admin@example.com')
      console.log('   密码: admin123')
    }
  } catch (error) {
    console.error('创建管理员账号失败:', error)
  }
}

// 启动流程:迁移 → 创建管理员 → 启动服务
async function bootstrap() {
  migrateUsersFromJson()
  await initializeAdminUser()

  app.use('/api/auth', authRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/trips', tripRoutes)

  // 健康检查
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  })

  // 错误处理
  app.use(
    (
      err: Error,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      console.error('服务器错误:', err)
      res.status(500).json({
        success: false,
        error: '服务器内部错误',
      })
    }
  )

  app.listen(PORT, () => {
    console.log(`🚀 后端服务器运行在 http://localhost:${PORT}`)
    console.log(`📡 API 端点: http://localhost:${PORT}/api`)
    console.log(`💾 数据库: ${join(process.cwd(), 'data', 'app.db')}`)
    const totalUsers = getAllUsers().length
    console.log(`👥 当前用户数: ${totalUsers}`)
  })
}

bootstrap()

export default app
