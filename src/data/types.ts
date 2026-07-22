// 行程项
export interface ItineraryItem {
  id: string
  startTime: string
  endTime: string
  placeName: string
  category: '交通' | '景点' | '美食' | '住宿' | '购物' | '娱乐'
  notes?: string
  estimatedCost: number
}

// 单日行程
export interface ItineraryDay {
  id: string
  dayIndex: number
  title: string
  summary: string
  dayBudget: number
  items: ItineraryItem[]
}

// 行程计划
export interface TripPlan {
  id: string
  destination: string
  startDate: string
  endDate: string
  budget: number
  preferences: string[]
  pace: 'relaxed' | 'standard' | 'intensive'
  status: 'draft' | 'completed' | 'failed'
  days: ItineraryDay[]
  createdAt: string
}

// 历史记录项
export interface HistoryItem {
  id: string
  title: string
  destination: string
  startDate: string
  endDate: string
  budget: number
  status: 'draft' | 'completed' | 'failed'
  createdAt: string
}

// 管理端统计
export interface AdminStats {
  totalTasks: number
  successRate: number
  avgLatency: number
  popularDestinations: DestinationRanking[]
  recentTasks: TaskItem[]
  userFeedback: FeedbackItem[]
}

// 热门目的地排行
export interface DestinationRanking {
  destination: string
  count: number
  growth: number
}

// 任务项
export interface TaskItem {
  id: string
  destination: string
  status: 'success' | 'failed'
  createdAt: string
  errorMessage?: string
}

// 用户反馈
export interface FeedbackItem {
  id: string
  tripId: string
  score: number
  comment: string
  createdAt: string
}

// 规划表单数据
export interface PlannerFormData {
  destination: string
  startDate: string
  endDate: string
  budget: number
  preferences: string[]
  pace: 'relaxed' | 'standard' | 'intensive'
}