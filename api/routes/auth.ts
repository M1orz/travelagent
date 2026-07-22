import { Router, Request, Response } from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcryptjs'
import { saveUser, findUserByEmail, findUserByUsername, findUserById, generateUUID, getCurrentTime } from '../database'
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()

// 注册
router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 2, max: 50 }).withMessage('用户名长度应在2-50个字符之间'),
    body('email').isEmail().normalizeEmail().withMessage('请输入有效的邮箱地址'),
    body('password').isLength({ min: 6 }).withMessage('密码长度至少为6位'),
  ],
  async (req: Request, res: Response) => {
    try {
      // 验证输入
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        })
      }

      const { username, email, password } = req.body

      // 检查邮箱是否已存在
      const existingUser = findUserByEmail(email)
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: '该邮箱已被注册',
        })
      }

      // 检查用户名是否已存在
      const existingUsername = findUserByUsername(username)
      if (existingUsername) {
        return res.status(400).json({
          success: false,
          error: '该用户名已被使用',
        })
      }

      // 加密密码
      const passwordHash = await bcrypt.hash(password, 10)

      // 生成用户ID
      const userId = generateUUID()
      const createdAt = getCurrentTime()

      // 创建用户对象
      const user = {
        id: userId,
        username,
        email,
        password_hash: passwordHash,
        created_at: createdAt,
        updated_at: createdAt,
      }

      // 保存用户
      saveUser(user)

      // 生成 token
      const token = generateToken(userId, email)

      // 返回用户信息
      res.status(201).json({
        success: true,
        data: {
          user: {
            id: userId,
            username,
            email,
          },
          token,
        },
      })
    } catch (error) {
      console.error('注册错误:', error)
      res.status(500).json({
        success: false,
        error: '服务器错误',
      })
    }
  }
)

// 登录
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('请输入有效的邮箱地址'),
    body('password').notEmpty().withMessage('密码不能为空'),
  ],
  async (req: Request, res: Response) => {
    try {
      // 验证输入
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        })
      }

      const { email, password } = req.body

      // 查询用户
      const user = findUserByEmail(email)
      if (!user) {
        return res.status(401).json({
          success: false,
          error: '邮箱或密码错误',
        })
      }

      // 验证密码
      const isValidPassword = await bcrypt.compare(password, user.password_hash)
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: '邮箱或密码错误',
        })
      }

      // 生成 token
      const token = generateToken(user.id, user.email)

      // 返回用户信息
      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
          },
          token,
        },
      })
    } catch (error) {
      console.error('登录错误:', error)
      res.status(500).json({
        success: false,
        error: '服务器错误',
      })
    }
  }
)

// 获取当前用户信息
router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const user = findUserById(req.userId!)
    if (!user) {
      return res.status(404).json({
        success: false,
        error: '用户不存在',
      })
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        created_at: user.created_at,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
})

export default router