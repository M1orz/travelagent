import { Router, Response } from 'express'
import { AuthRequest, adminMiddleware } from '../middleware/auth'
import { initDatabase } from '../database'

const router = Router()

// 获取所有用户列表（仅管理员）
router.get('/users', adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const database = initDatabase()

    // 查询用户基本信息及各自行程数
    const users = database
      .prepare(
        `SELECT u.id, u.username, u.email, u.created_at,
                (SELECT COUNT(*) FROM trip_plans t WHERE t.user_id = u.id) AS trip_count
         FROM users u
         ORDER BY u.created_at DESC`
      )
      .all() as Array<{
      id: string
      username: string
      email: string
      created_at: string
      trip_count: number
    }>

    res.json({
      success: true,
      data: users,
    })
  } catch (error) {
    console.error('获取用户列表错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

// 获取平台统计信息（仅管理员）
router.get('/stats', adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const database = initDatabase()

    const totalUsers =
      (
        database
          .prepare('SELECT COUNT(*) AS count FROM users')
          .get() as { count: number }
      ).count || 0

    const totalTrips =
      (
        database
          .prepare('SELECT COUNT(*) AS count FROM trip_plans')
          .get() as { count: number }
      ).count || 0

    const activeUsers =
      (
        database
          .prepare(
            `SELECT COUNT(DISTINCT user_id) AS count
             FROM trip_plans`
          )
          .get() as { count: number }
      ).count || 0

    const statusRows = database
      .prepare(
        `SELECT status, COUNT(*) AS count
         FROM trip_plans
         GROUP BY status`
      )
      .all() as Array<{ status: string; count: number }>

    const tripsByStatus: Record<string, number> = {
      draft: 0,
      completed: 0,
      failed: 0,
    }
    for (const row of statusRows) {
      tripsByStatus[row.status] = row.count
    }

    const stats = {
      total_users: totalUsers,
      total_trips: totalTrips,
      active_users: activeUsers,
      trips_by_status: tripsByStatus,
    }

    res.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error('获取统计信息错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

export default router
