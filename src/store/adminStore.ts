import { create } from 'zustand'
import { AdminStats } from '@/data/types'
import { mockAdminStats } from '@/data/mockTrips'

interface AdminState {
  stats: AdminStats
  loadStats: () => Promise<void>
}

export const useAdminStore = create<AdminState>((set) => ({
  stats: mockAdminStats,

  loadStats: async () => {
    // 模拟加载数据
    await new Promise((resolve) => setTimeout(resolve, 500))
    set({ stats: mockAdminStats })
  },
}))