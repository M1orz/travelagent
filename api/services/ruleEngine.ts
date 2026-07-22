import { TripPlanInput, LLMTripPlanResponse } from '../types/trip'
import placesData from '../data/places.json'

export interface Place {
  id: string
  name: string
  category: string
  lat: number
  lng: number
  rating: number
  cost: number
  duration: number
  tags: string[]
  description: string
}

export interface Restaurant {
  id: string
  name: string
  category: string
  lat: number
  lng: number
  rating: number
  avgCost: number
  tags: string[]
  description: string
}

export interface Hotel {
  id: string
  name: string
  category: string
  lat: number
  lng: number
  rating: number
  avgCost: number
  tags: string[]
  description: string
}

export interface CityData {
  name: string
  lat: number
  lng: number
  description: string
  attractions: Place[]
  restaurants: Restaurant[]
  hotels: Hotel[]
}

const cities = placesData.cities as Record<string, CityData>

function getCityData(destination: string): CityData | null {
  const normalizedDest = destination.replace(/市|省/g, '')
  return cities[normalizedDest] || cities[destination] || null
}

function filterByPreferences(items: Place[], preferences: string[]): Place[] {
  if (preferences.length === 0) return items
  
  return items.filter(item => {
    return item.tags.some(tag => preferences.includes(tag))
  })
}

function sortByScore(items: Place[], preferences: string[]): Place[] {
  return [...items].sort((a, b) => {
    const aScore = calculateScore(a, preferences)
    const bScore = calculateScore(b, preferences)
    return bScore - aScore
  })
}

function calculateScore(place: Place, preferences: string[]): number {
  let score = place.rating * 20
  
  if (preferences.length > 0) {
    const matchedTags = place.tags.filter(tag => preferences.includes(tag)).length
    score += matchedTags * 15
  }
  
  if (place.cost === 0) {
    score += 10
  }
  
  return score
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function greedyRouteOptimization(places: Place[]): Place[] {
  if (places.length <= 1) return places
  
  const result: Place[] = []
  const remaining = [...places]
  
  let current = remaining[0]
  result.push(current)
  remaining.splice(0, 1)
  
  while (remaining.length > 0) {
    let nearestIndex = 0
    let minDistance = Infinity
    
    for (let i = 0; i < remaining.length; i++) {
      const distance = calculateDistance(current.lat, current.lng, remaining[i].lat, remaining[i].lng)
      if (distance < minDistance) {
        minDistance = distance
        nearestIndex = i
      }
    }
    
    current = remaining[nearestIndex]
    result.push(current)
    remaining.splice(nearestIndex, 1)
  }
  
  return result
}

function getAttractionsPerDay(pace: string, day: number, totalDays: number): number {
  const paceMultiplier = {
    relaxed: 0.7,
    standard: 1.0,
    intensive: 1.3
  }
  
  const baseCount = day === 1 || day === totalDays ? 2 : 3
  return Math.round(baseCount * paceMultiplier[pace])
}

function generateTimeSlots(count: number): { startTime: string; endTime: string }[] {
  const slots: { startTime: string; endTime: string }[] = []
  
  if (count >= 1) {
    slots.push({ startTime: '09:00', endTime: '11:30' })
  }
  if (count >= 2) {
    slots.push({ startTime: '14:00', endTime: '16:30' })
  }
  if (count >= 3) {
    slots.push({ startTime: '17:00', endTime: '19:00' })
  }
  
  return slots
}

function selectRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function selectByBudget(items: Restaurant[], budget: number, maxCost: number): Restaurant {
  const affordable = items.filter(item => item.avgCost <= maxCost)
  if (affordable.length > 0) {
    return selectRandom(affordable)
  }
  return selectRandom(items)
}

function generateDailyItinerary(
  dayIndex: number,
  date: string,
  attractions: Place[],
  restaurants: Restaurant[],
  pace: string,
  dailyBudget: number,
  destination: string
) {
  const totalDays = 7
  
  const slots = generateTimeSlots(attractions.length)
  
  const items = []
  
  for (let i = 0; i < attractions.length && i < slots.length; i++) {
    const slot = slots[i]
    const attraction = attractions[i]
    
    items.push({
      startTime: slot.startTime,
      endTime: slot.endTime,
      placeName: attraction.name,
      category: attraction.category,
      notes: attraction.description,
      estimatedCost: attraction.cost,
      address: `${destination}${attraction.name}附近`,
      rating: attraction.rating,
      latitude: attraction.lat,
      longitude: attraction.lng
    })
  }
  
  const lunchBudget = Math.floor(dailyBudget * 0.2)
  const dinnerBudget = Math.floor(dailyBudget * 0.25)
  
  const lunchRestaurant = selectByBudget(restaurants, dailyBudget, lunchBudget)
  const dinnerRestaurant = selectByBudget(restaurants, dailyBudget, dinnerBudget)
  
  items.splice(1, 0, {
    startTime: '12:00',
    endTime: '13:30',
    placeName: lunchRestaurant.name,
    category: 'restaurant',
    notes: lunchRestaurant.description,
    estimatedCost: lunchRestaurant.avgCost,
    address: `${destination}${lunchRestaurant.name}附近`,
    rating: lunchRestaurant.rating,
    latitude: lunchRestaurant.lat,
    longitude: lunchRestaurant.lng
  })
  
  items.push({
    startTime: '19:00',
    endTime: '20:30',
    placeName: dinnerRestaurant.name,
    category: 'restaurant',
    notes: dinnerRestaurant.description,
    estimatedCost: dinnerRestaurant.avgCost,
    address: `${destination}${dinnerRestaurant.name}附近`,
    rating: dinnerRestaurant.rating,
    latitude: dinnerRestaurant.lat,
    longitude: dinnerRestaurant.lng
  })
  
  const totalCost = items.reduce((sum, item) => sum + item.estimatedCost, 0)
  
  return {
    dayIndex,
    date,
    title: `第${dayIndex}天 - ${destination}探索之旅`,
    summary: `今天将游览${destination}的精彩景点，体验当地美食文化。`,
    dayBudget: Math.max(totalCost, dailyBudget),
    items
  }
}

function generateBudgetBreakdown(budget: number): LLMTripPlanResponse['budgetBreakdown'] {
  return {
    transportation: Math.floor(budget * 0.2),
    accommodation: Math.floor(budget * 0.3),
    food: Math.floor(budget * 0.25),
    attractions: Math.floor(budget * 0.15),
    shopping: Math.floor(budget * 0.05),
    entertainment: Math.floor(budget * 0.03),
    other: Math.floor(budget * 0.02),
    total: budget
  }
}

function generateTips(destination: string, departure: string): LLMTripPlanResponse['tips'] {
  const cityData = getCityData(destination)
  
  return [
    {
      category: 'transport',
      title: '交通建议',
      content: `建议提前预订${departure}到${destination}的交通工具。${destination}市内交通方便，可选择地铁、公交或打车。`,
      priority: 'high'
    },
    {
      category: 'accommodation',
      title: '住宿建议',
      content: '推荐选择市中心或景点附近的住宿，方便出行。',
      priority: 'medium'
    },
    {
      category: 'food',
      title: '美食建议',
      content: `${destination}美食众多，${cityData ? cityData.description : ''}建议尝试当地特色美食。`,
      priority: 'medium'
    },
    {
      category: 'attraction',
      title: '景点游览',
      content: '热门景点建议提前在网上购票，避开人流高峰时段。',
      priority: 'high'
    },
    {
      category: 'safety',
      title: '安全提示',
      content: '注意保管好个人财物，遵守景区规定，尊重当地文化习俗。',
      priority: 'high'
    }
  ]
}

export function generateTripPlan(input: TripPlanInput): LLMTripPlanResponse {
  const cityData = getCityData(input.destination)
  
  if (!cityData) {
    return generateFallbackTripPlan(input)
  }
  
  const days = Math.ceil((new Date(input.endDate).getTime() - new Date(input.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1
  const dailyBudget = Math.floor(input.budget / days)
  
  let attractions = cityData.attractions
  
  if (input.preferences.length > 0) {
    attractions = filterByPreferences(attractions, input.preferences)
  }
  
  attractions = sortByScore(attractions, input.preferences)
  
  const selectedAttractions: Place[][] = []
  let remainingAttractions = [...attractions]
  
  for (let i = 1; i <= days; i++) {
    const count = getAttractionsPerDay(input.pace, i, days)
    const dayAttractions = remainingAttractions.splice(0, count)
    
    if (dayAttractions.length > 0) {
      const optimized = greedyRouteOptimization(dayAttractions)
      selectedAttractions.push(optimized)
    } else {
      selectedAttractions.push([])
    }
  }
  
  const tripDays = []
  
  for (let i = 0; i < days; i++) {
    const date = new Date(input.startDate)
    date.setDate(date.getDate() + i)
    
    const dayAttractions = selectedAttractions[i] || []
    
    if (dayAttractions.length === 0) {
      const randomAttractions = cityData.attractions.slice(0, getAttractionsPerDay(input.pace, i + 1, days))
      tripDays.push(
        generateDailyItinerary(
          i + 1,
          date.toISOString().split('T')[0],
          randomAttractions,
          cityData.restaurants,
          input.pace,
          dailyBudget,
          input.destination
        )
      )
    } else {
      tripDays.push(
        generateDailyItinerary(
          i + 1,
          date.toISOString().split('T')[0],
          dayAttractions,
          cityData.restaurants,
          input.pace,
          dailyBudget,
          input.destination
        )
      )
    }
  }
  
  return {
    days: tripDays,
    budgetBreakdown: generateBudgetBreakdown(input.budget),
    tips: generateTips(input.destination, input.departure)
  }
}

function generateFallbackTripPlan(input: TripPlanInput): LLMTripPlanResponse {
  const days = Math.ceil((new Date(input.endDate).getTime() - new Date(input.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1
  const dailyBudget = Math.floor(input.budget / days)
  
  const baseCoord = { lat: 30.5728, lng: 104.0668 }
  
  const randomNearby = (index: number) => ({
    lat: baseCoord.lat + (index * 0.01) - 0.02 + (Math.random() - 0.5) * 0.01,
    lng: baseCoord.lng + (index * 0.01) - 0.02 + (Math.random() - 0.5) * 0.01
  })
  
  const tripDays = []
  
  for (let i = 1; i <= days; i++) {
    const date = new Date(input.startDate)
    date.setDate(date.getDate() + i - 1)
    
    const coord1 = randomNearby(0)
    const coord2 = randomNearby(1)
    const coord3 = randomNearby(2)
    const coord4 = randomNearby(3)
    
    tripDays.push({
      dayIndex: i,
      date: date.toISOString().split('T')[0],
      title: `第${i}天 - ${input.destination}探索`,
      summary: `今天将游览${input.destination}的著名景点，体验当地文化。`,
      dayBudget: dailyBudget,
      items: [
        {
          startTime: '09:00',
          endTime: '11:00',
          placeName: `${input.destination}著名景点${i}`,
          category: 'attraction',
          notes: '建议提前购票，避开人流高峰',
          estimatedCost: Math.floor(dailyBudget * 0.3),
          address: `${input.destination}市中心`,
          rating: 4.5,
          latitude: coord1.lat,
          longitude: coord1.lng
        },
        {
          startTime: '12:00',
          endTime: '13:30',
          placeName: `当地特色餐厅${i}`,
          category: 'restaurant',
          notes: '品尝当地特色美食',
          estimatedCost: Math.floor(dailyBudget * 0.2),
          address: `${input.destination}美食街`,
          rating: 4.3,
          latitude: coord2.lat,
          longitude: coord2.lng
        },
        {
          startTime: '14:00',
          endTime: '17:00',
          placeName: `${input.destination}文化体验${i}`,
          category: 'attraction',
          notes: '了解当地历史文化',
          estimatedCost: Math.floor(dailyBudget * 0.25),
          address: `${input.destination}文化区`,
          rating: 4.7,
          latitude: coord3.lat,
          longitude: coord3.lng
        },
        {
          startTime: '18:00',
          endTime: '19:30',
          placeName: `特色晚餐${i}`,
          category: 'restaurant',
          notes: '享受当地夜生活',
          estimatedCost: Math.floor(dailyBudget * 0.15),
          address: `${input.destination}夜市`,
          rating: 4.4,
          latitude: coord4.lat,
          longitude: coord4.lng
        }
      ]
    })
  }
  
  return {
    days: tripDays,
    budgetBreakdown: generateBudgetBreakdown(input.budget),
    tips: generateTips(input.destination, input.departure)
  }
}