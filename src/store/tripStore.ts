import { create } from 'zustand'
import { TripPlan, HistoryItem, PlannerFormData } from '@/data/types'

interface TripState {
  currentTrip: TripPlan | null
  history: HistoryItem[]
  isGenerating: boolean

  setCurrentTrip: (trip: TripPlan | null) => void
  addToHistory: (item: HistoryItem) => void
  setGenerating: (status: boolean) => void
  generateTrip: (formData: PlannerFormData) => Promise<void>
}

export const useTripStore = create<TripState>((set) => ({
  currentTrip: null,
  history: [],
  isGenerating: false,

  setCurrentTrip: (trip) => set({ currentTrip: trip }),

  addToHistory: (item) =>
    set((state) => ({
      history: [item, ...state.history],
    })),

  setGenerating: (status) => set({ isGenerating: status }),

  generateTrip: async (formData: PlannerFormData) => {
    set({ isGenerating: true })

    // 模拟生成过程
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // 这里应该调用真实的 API，但我们使用 Mock 数据
    const mockTrip: TripPlan = {
      id: Date.now().toString(),
      destination: formData.destination,
      startDate: formData.startDate,
      endDate: formData.endDate,
      budget: formData.budget,
      preferences: formData.preferences,
      pace: formData.pace,
      status: 'completed',
      createdAt: new Date().toISOString(),
      days: [],
    }

    set({
      currentTrip: mockTrip,
      isGenerating: false,
    })

    // 添加到历史记录
    const historyItem: HistoryItem = {
      id: mockTrip.id,
      title: `${formData.destination}之旅`,
      destination: formData.destination,
      startDate: formData.startDate,
      endDate: formData.endDate,
      budget: formData.budget,
      status: 'completed',
      createdAt: mockTrip.createdAt,
    }

    set((state) => ({
      history: [historyItem, ...state.history],
    }))
  },
}))