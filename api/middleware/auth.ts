import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { findUserById } from '../database'

// JWT 密钥（生产环境应该从环境变量读取）
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// 扩展 Request 接口
export interface AuthRequest extends Request {
  userId?: string
  userEmail?: string
  isAdmin?: boolean
}

// JWT Payload 接口
interface JWTPayload {
  userId: string
  email: string
  iat: number
  exp: number
}

// 认证中间件
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    // 从 header 获取 token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: '未提供认证令牌',
      })
    }

    const token = authHeader.substring(7) // 移除 'Bearer '

    // 验证 token
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload

    // 将用户信息附加到 request
    req.userId = decoded.userId
    req.userEmail = decoded.email

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: '无效的认证令牌',
    })
  }
}

// 管理员权限中间件
export function adminMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    // 先执行认证
    authMiddleware(req, res, () => {
      // 检查是否是管理员
      const user = findUserById(req.userId!)
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: '用户不存在',
        })
      }

      // 检查是否是管理员（通过邮箱判断）
      if (user.email !== 'admin@example.com') {
        return res.status(403).json({
          success: false,
          error: '权限不足，只有管理员可以访问',
        })
      }

      req.isAdmin = true
      next()
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: '服务器错误',
    })
  }
}

// 生成 JWT Token
export function generateToken(userId: string, email: string): string {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: '7d' } // 7 天过期
  )
}