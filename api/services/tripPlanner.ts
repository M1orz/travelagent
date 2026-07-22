import { TripPlanInput, LLMTripPlanResponse } from '../types/trip'
import { generateTripPlan } from './ruleEngine'

export async function planTrip(input: TripPlanInput): Promise<LLMTripPlanResponse> {
  try {
    console.log('使用规则引擎生成行程规划')
    return generateTripPlan(input)
  } catch (error) {
    console.error('行程规划失败:', error)
    throw error
  }
}