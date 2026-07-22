// 行程规划相关类型定义

// 用户输入
export interface TripPlanInput {
  departure: string        // 出发地
  destination: string      // 目的地
  startDate: string        // 开始日期 (YYYY-MM-DD)
  endDate: string          // 结束日期 (YYYY-MM-DD)
  budget: number           // 预算（元）
  preferences: string[]    // 偏好标签
  pace: 'relaxed' | 'standard' | 'intensive'  // 行程节奏
}

// 行程项
export interface ItineraryItem {
  id: string
  startTime: string        // 开始时间 (HH:mm)
  endTime: string          // 结束时间 (HH:mm)
  placeName: string        // 地点名称
  category: 'attraction' | 'restaurant' | 'hotel' | 'transport' | 'shopping' | 'entertainment'
  notes: string            // 备注/建议
  estimatedCost: number    // 预估费用（元）
  address?: string         // 地址
  rating?: number          // 评分 (1-5)
  latitude?: number        // 纬度
  longitude?: number       // 经度
}

// 每日行程
export interface ItineraryDay {
  id: string
  dayIndex: number         // 第几天 (1-based)
  date: string             // 日期 (YYYY-MM-DD)
  title: string            // 当日主题
  summary: string          // 当日总结
  dayBudget: number        // 当日预算（元）
  items: ItineraryItem[]   // 行程项列表
}

// 预算拆分
export interface BudgetBreakdown {
  transportation: number   // 交通费用
  accommodation: number    // 住宿费用
  food: number            // 餐饮费用
  attractions: number     // 景点门票
  shopping: number        // 购物费用
  entertainment: number   // 娱乐费用
  other: number           // 其他费用
  total: number           // 总预算
}

// 旅行建议
export interface TravelTip {
  category: 'transport' | 'accommodation' | 'food' | 'attraction' | 'shopping' | 'safety' | 'culture'
  title: string
  content: string
  priority: 'high' | 'medium' | 'low'
}

// 完整行程计划
export interface TripPlan {
  id: string
  userId: string
  input: TripPlanInput
  days: ItineraryDay[]
  budgetBreakdown: BudgetBreakdown
  tips: TravelTip[]
  status: 'draft' | 'generating' | 'completed' | 'failed'
  createdAt: string
  updatedAt: string
}

// 大模型响应格式
export interface LLMTripPlanResponse {
  days: Array<{
    dayIndex: number
    date: string
    title: string
    summary: string
    dayBudget: number
    items: Array<{
      startTime: string
      endTime: string
      placeName: string
      category: string
      notes: string
      estimatedCost: number
      address?: string
      rating?: number
      latitude?: number
      longitude?: number
    }>
  }>
  budgetBreakdown: {
    transportation: number
    accommodation: number
    food: number
    attractions: number
    shopping: number
    entertainment: number
    other: number
    total: number
  }
  tips: Array<{
    category: string
    title: string
    content: string
    priority: string
  }>
}