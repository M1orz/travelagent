import Database from 'better-sqlite3'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { mkdirSync } from 'fs'
import { fileURLToPath } from 'url'

// 当前文件目录(ESM 兼容)
const __filename = fileURLToPath(import.meta.url)
const __dirname = join(__filename, '..')

// 数据文件路径
const DATA_DIR = join(process.cwd(), 'data')
const DB_FILE = join(DATA_DIR, 'app.db')
const MIGRATIONS_FILE = join(__dirname, 'migrations', '001_init.sql')

let db: Database.Database

// 初始化数据库连接
export function initDatabase(): Database.Database {
  if (db) return db

  // 确保 data 目录存在
  mkdirSync(DATA_DIR, { recursive: true })

  db = new Database(DB_FILE)
  db.pragma('journal_mode = WAL') // 启用 WAL 模式提升并发性能
  db.pragma('foreign_keys = ON') // 启用外键约束

  // 执行迁移脚本
  if (existsSync(MIGRATIONS_FILE)) {
    const sql = readFileSync(MIGRATIONS_FILE, 'utf-8')
    db.exec(sql)
  }

  return db
}

// 用户接口
export interface UserRow {
  id: string
  username: string
  email: string
  password_hash: string
  created_at: string
  updated_at: string
}

// 行程接口
export interface TripRow {
  id: string
  user_id: string
  departure: string | null
  destination: string
  start_date: string
  end_date: string
  budget: number | null
  preferences: string | null
  pace: string | null
  status: string
  created_at: string
  updated_at: string
}

// 完整行程计划接口（包含详细数据）
export interface TripPlanRow extends TripRow {
  departure: string
  days: string | null  // JSON字符串
  budget_breakdown: string | null  // JSON字符串
  tips: string | null  // JSON字符串
}

// 保存用户
export function saveUser(user: {
  id: string
  username: string
  email: string
  password_hash: string
  created_at: string
  updated_at: string
}): void {
  const database = initDatabase()
  const stmt = database.prepare(`
    INSERT INTO users (id, username, email, password_hash, created_at, updated_at)
    VALUES (@id, @username, @email, @password_hash, @created_at, @updated_at)
  `)
  stmt.run(user)
}

// 查找用户
export function findUserByEmail(email: string): UserRow | undefined {
  const database = initDatabase()
  return database.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | UserRow
    | undefined
}

export function findUserByUsername(username: string): UserRow | undefined {
  const database = initDatabase()
  return database
    .prepare('SELECT * FROM users WHERE username = ?')
    .get(username) as UserRow | undefined
}

export function findUserById(id: string): UserRow | undefined {
  const database = initDatabase()
  return database.prepare('SELECT * FROM users WHERE id = ?').get(id) as
    | UserRow
    | undefined
}

// 获取所有用户
export function getAllUsers(): UserRow[] {
  const database = initDatabase()
  return database.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as UserRow[]
}

// 保存行程数据
export function saveTrip(trip: {
  id: string
  user_id: string
  departure?: string | null
  destination: string
  start_date: string
  end_date: string
  budget?: number | null
  preferences?: string | null
  pace?: string | null
  status?: string
  created_at?: string
  updated_at?: string
}): void {
  const database = initDatabase()
  const stmt = database.prepare(`
    INSERT INTO trip_plans (id, user_id, departure, destination, start_date, end_date, budget, preferences, pace, status, created_at, updated_at)
    VALUES (@id, @user_id, @departure, @destination, @start_date, @end_date, @budget, @preferences, @pace, @status, @created_at, @updated_at)
  `)
  stmt.run({
    departure: null,
    budget: null,
    preferences: null,
    pace: null,
    status: 'draft',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...trip,
  })
}

// 保存完整行程计划
export function saveTripPlan(tripPlan: {
  id: string
  user_id: string
  departure: string
  destination: string
  start_date: string
  end_date: string
  budget: number
  preferences: string
  pace: string
  status: string
  days: string
  budget_breakdown: string
  tips: string
  created_at: string
  updated_at: string
}): void {
  const database = initDatabase()

  // 先保存基本信息
  const stmt = database.prepare(`
    INSERT OR REPLACE INTO trip_plans (id, user_id, departure, destination, start_date, end_date, budget, preferences, pace, status, created_at, updated_at)
    VALUES (@id, @user_id, @departure, @destination, @start_date, @end_date, @budget, @preferences, @pace, @status, @created_at, @updated_at)
  `)
  stmt.run({
    id: tripPlan.id,
    user_id: tripPlan.user_id,
    departure: tripPlan.departure,
    destination: tripPlan.destination,
    start_date: tripPlan.start_date,
    end_date: tripPlan.end_date,
    budget: tripPlan.budget,
    preferences: tripPlan.preferences,
    pace: tripPlan.pace,
    status: tripPlan.status,
    created_at: tripPlan.created_at,
    updated_at: tripPlan.updated_at,
  })

  // 保存详细数据到单独的表
  const detailStmt = database.prepare(`
    INSERT OR REPLACE INTO trip_plan_details (trip_id, days, budget_breakdown, tips, created_at, updated_at)
    VALUES (@trip_id, @days, @budget_breakdown, @tips, @created_at, @updated_at)
  `)
  detailStmt.run({
    trip_id: tripPlan.id,
    days: tripPlan.days,
    budget_breakdown: tripPlan.budget_breakdown,
    tips: tripPlan.tips,
    created_at: tripPlan.created_at,
    updated_at: tripPlan.updated_at,
  })
}

// 获取用户行程列表
export function getUserTrips(userId: string): TripRow[] {
  const database = initDatabase()
  return database
    .prepare('SELECT * FROM trip_plans WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as TripRow[]
}

// 获取行程详情
export function getTripById(id: string): TripRow | undefined {
  const database = initDatabase()
  return database.prepare('SELECT * FROM trip_plans WHERE id = ?').get(id) as
    | TripRow
    | undefined
}

// 获取行程详细数据
export function getTripPlanDetail(tripId: string): { days: string; budget_breakdown: string; tips: string } | undefined {
  const database = initDatabase()
  return database.prepare('SELECT days, budget_breakdown, tips FROM trip_plan_details WHERE trip_id = ?').get(tripId) as
    | { days: string; budget_breakdown: string; tips: string }
    | undefined
}

// 删除行程
export function deleteTrip(id: string): boolean {
  const database = initDatabase()
  const result = database.prepare('DELETE FROM trip_plans WHERE id = ?').run(id)
  return result.changes > 0
}

// 获取所有行程(管理员)
export function getAllTrips(): TripRow[] {
  const database = initDatabase()
  return database.prepare('SELECT * FROM trip_plans ORDER BY created_at DESC').all() as TripRow[]
}

// 辅助函数：生成 UUID
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// 辅助函数：获取当前时间
export function getCurrentTime(): string {
  return new Date().toISOString()
}
