import { Router, Response } from 'express'
import { body, validationResult } from 'express-validator'
import { AuthRequest, authMiddleware } from '../middleware/auth'
import { planTrip } from '../services/tripPlanner'
import { saveTrip, saveTripPlan, getUserTrips, getTripById, getTripPlanDetail, deleteTrip, generateUUID, getCurrentTime } from '../database'
import { TripPlan, TripPlanInput } from '../types/trip'
import placesData from '../data/places.json'
const cities = placesData.cities

const router = Router()

// 获取支持的城市列表
router.get('/cities', (_req, res: Response) => {
  try {
    const supportedCities = Object.keys(cities).map((key) => ({
      name: cities[key].name,
      description: cities[key].description,
      lat: cities[key].lat,
      lng: cities[key].lng,
      attractionCount: cities[key].attractions.length,
    }))
    
    res.json({
      success: true,
      data: supportedCities,
    })
  } catch (error) {
    console.error('获取城市列表错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

// 创建行程计划
router.post(
  '/',
  authMiddleware,
  [
    body('departure').optional(),
    body('destination').trim().notEmpty().withMessage('目的地不能为空'),
    body('startDate').isISO8601().withMessage('开始日期格式不正确'),
    body('endDate').isISO8601().withMessage('结束日期格式不正确'),
    body('budget').isNumeric().isFloat({ min: 0 }).withMessage('预算必须为正数'),
    body('preferences').isArray().withMessage('偏好必须是数组'),
    body('pace').isIn(['relaxed', 'standard', 'intensive']).withMessage('行程节奏不正确'),
  ],
  async (req: AuthRequest, res: Response) => {
    try {
      // 验证输入
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        })
      }

      const input: TripPlanInput = req.body
      const userId = req.userId!

      // 验证日期
      const startDate = new Date(input.startDate)
      const endDate = new Date(input.endDate)
      if (endDate <= startDate) {
        return res.status(400).json({
          success: false,
          error: '结束日期必须晚于开始日期',
        })
      }

      // 创建行程计划记录
      const tripId = generateUUID()
      const now = getCurrentTime()
      
      // 保存基本信息到数据库
      saveTrip({
        id: tripId,
        user_id: userId,
        destination: input.destination,
        start_date: input.startDate,
        end_date: input.endDate,
        budget: input.budget,
        preferences: JSON.stringify(input.preferences),
        pace: input.pace,
        status: 'generating',
        created_at: now,
        updated_at: now
      })

      // 异步生成行程计划
      generateTripPlanAsync(tripId, input)

      res.status(201).json({
        success: true,
        data: {
          id: tripId,
          status: 'generating',
          message: '行程计划生成中，请稍后查看'
        }
      })
    } catch (error) {
      console.error('创建行程计划错误:', error)
      res.status(500).json({
        success: false,
        error: '服务器错误',
      })
    }
  }
)

// 异步生成行程计划
async function generateTripPlanAsync(tripId: string, input: TripPlanInput) {
  try {
    // 调用大模型生成行程计划
    const llmResponse = await planTrip(input)

    // 为每个行程项生成唯一ID
    const daysWithIds = llmResponse.days.map((day, dayIndex) => ({
      ...day,
      id: `day-${dayIndex + 1}`,
      items: day.items.map((item, itemIndex) => ({
        ...item,
        id: `item-${dayIndex + 1}-${itemIndex + 1}`
      }))
    }))

    // 更新行程计划状态并保存详细数据
    const trip = getTripById(tripId)
    if (trip) {
      const now = getCurrentTime()
      saveTripPlan({
        id: tripId,
        user_id: trip.user_id,
        departure: input.departure,
        destination: input.destination,
        start_date: input.startDate,
        end_date: input.endDate,
        budget: input.budget,
        preferences: JSON.stringify(input.preferences),
        pace: input.pace,
        status: 'completed',
        days: JSON.stringify(daysWithIds),
        budget_breakdown: JSON.stringify(llmResponse.budgetBreakdown),
        tips: JSON.stringify(llmResponse.tips),
        created_at: trip.created_at,
        updated_at: now
      })
    }
  } catch (error) {
    console.error('生成行程计划失败:', error)

    // 更新状态为失败
    const database = require('../database').initDatabase()
    database.prepare('UPDATE trip_plans SET status = ?, updated_at = ? WHERE id = ?')
      .run('failed', getCurrentTime(), tripId)
  }
}

// 获取用户行程列表
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!
    const trips = getUserTrips(userId)
    
    // 按创建时间倒序排列
    trips.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    
    res.json({
      success: true,
      data: trips
    })
  } catch (error) {
    console.error('获取行程列表错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

// 获取行程详情
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.userId!
    
    const trip = getTripById(id)
    if (!trip) {
      return res.status(404).json({
        success: false,
        error: '行程不存在',
      })
    }
    
    // 检查权限
    if (trip.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: '无权访问此行程',
      })
    }
    
    // 如果行程已完成，从数据库获取详细数据
    if (trip.status === 'completed') {
      const detail = getTripPlanDetail(id)

      // 构建符合前端 TripPlan 类型的数据结构
      const tripDetail: TripPlan = {
        id: trip.id,
        userId: trip.user_id,
        input: {
          departure: trip.departure || '',
          destination: trip.destination,
          startDate: trip.start_date,
          endDate: trip.end_date,
          budget: trip.budget || 0,
          preferences: trip.preferences ? JSON.parse(trip.preferences) : [],
          pace: (trip.pace as 'relaxed' | 'standard' | 'intensive') || 'standard'
        },
        days: detail?.days ? JSON.parse(detail.days) : [],
        budgetBreakdown: detail?.budget_breakdown ? JSON.parse(detail.budget_breakdown) : {
          transportation: 0,
          accommodation: 0,
          food: 0,
          attractions: 0,
          shopping: 0,
          entertainment: 0,
          other: 0,
          total: trip.budget || 0
        },
        tips: detail?.tips ? JSON.parse(detail.tips) : [],
        status: trip.status as 'draft' | 'generating' | 'completed' | 'failed',
        createdAt: trip.created_at,
        updatedAt: trip.updated_at
      }

      return res.json({
        success: true,
        data: tripDetail
      })
    }

    // 如果行程未完成，返回基本信息（构建部分 TripPlan 结构）
    const tripDetail: Partial<TripPlan> = {
      id: trip.id,
      userId: trip.user_id,
      input: {
        departure: trip.departure || '',
        destination: trip.destination,
        startDate: trip.start_date,
        endDate: trip.end_date,
        budget: trip.budget || 0,
        preferences: trip.preferences ? JSON.parse(trip.preferences) : [],
        pace: (trip.pace as 'relaxed' | 'standard' | 'intensive') || 'standard'
      },
      status: trip.status as 'draft' | 'generating' | 'completed' | 'failed',
      createdAt: trip.created_at,
      updatedAt: trip.updated_at
    }

    res.json({
      success: true,
      data: tripDetail
    })
  } catch (error) {
    console.error('获取行程详情错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

// 删除行程
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.userId!
    
    const trip = getTripById(id)
    if (!trip) {
      return res.status(404).json({
        success: false,
        error: '行程不存在',
      })
    }
    
    // 检查权限
    if (trip.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: '无权删除此行程',
      })
    }
    
    const success = deleteTrip(id)
    if (success) {
      res.json({
        success: true,
        message: '行程删除成功'
      })
    } else {
      res.status(500).json({
        success: false,
        error: '删除失败',
      })
    }
  } catch (error) {
    console.error('删除行程错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

// 重新生成行程
router.post('/:id/regenerate', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.userId!
    
    const trip = getTripById(id)
    if (!trip) {
      return res.status(404).json({
        success: false,
        error: '行程不存在',
      })
    }
    
    // 检查权限
    if (trip.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: '无权操作此行程',
      })
    }
    
    // 更新状态为生成中
    const database = require('../database').initDatabase()
    database.prepare('UPDATE trip_plans SET status = ?, updated_at = ? WHERE id = ?')
      .run('generating', getCurrentTime(), id)
    
    // 重新构建输入参数
    const input: TripPlanInput = {
      departure: '出发地', // 这里需要从数据库获取，暂时使用默认值
      destination: trip.destination,
      startDate: trip.start_date,
      endDate: trip.end_date,
      budget: trip.budget || 0,
      preferences: trip.preferences ? JSON.parse(trip.preferences) : [],
      pace: (trip.pace as any) || 'standard'
    }
    
    // 异步重新生成
    generateTripPlanAsync(id, input)
    
    res.json({
      success: true,
      message: '行程重新生成中，请稍后查看'
    })
  } catch (error) {
    console.error('重新生成行程错误:', error)
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

export default router