import { useState, useEffect } from 'react'

// 每日颜色映射
const dayColors: Record<number, string> = {
  1: '#007AFF',
  2: '#FF6B35',
  3: '#2E7D32',
  4: '#FF6B6B',
  5: '#3F51B5',
  6: '#FFC107',
  7: '#E91E63',
}
import { Loader2, MapPin, Sparkles, Calendar, DollarSign, Clock, Star, Map, X, ChevronRight, Search } from 'lucide-react'

interface City {
  name: string
  description: string
  lat: number
  lng: number
  attractionCount: number
}
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import TripMap from '@/components/TripMap'
import { TripPlanInput, TripPlan } from '@/types/trip'

const preferenceOptions = [
  '美食',
  '历史文化',
  '自然风光',
  '购物',
  '娱乐',
  '摄影',
  '亲子活动',
]

export default function Planner() {
  const [formData, setFormData] = useState<Omit<TripPlanInput, 'departure'>>({
    destination: '',
    startDate: '',
    endDate: '',
    budget: 3000,
    preferences: [],
    pace: 'standard',
  })

  const [currentTrip, setCurrentTrip] = useState<TripPlan | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all')
  const [cities, setCities] = useState<City[]>([])
  const [showCitiesModal, setShowCitiesModal] = useState(false)
  const [citySearch, setCitySearch] = useState('')

  useEffect(() => {
    fetchCities()
  }, [])

  const fetchCities = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/trips/cities')
      const data = await response.json()
      if (data.success) {
        setCities(data.data)
      }
    } catch (error) {
      console.error('获取城市列表失败:', error)
    }
  }

  const filteredCities = cities.filter(
    (city) =>
      city.name.toLowerCase().includes(citySearch.toLowerCase()) ||
      city.description.toLowerCase().includes(citySearch.toLowerCase())
  )

  const selectCity = (cityName: string) => {
    setFormData({ ...formData, destination: cityName })
    setShowCitiesModal(false)
    setCitySearch('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsGenerating(true)

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('请先登录')
        return
      }

      const response = await fetch('http://localhost:3001/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, departure: '' })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '生成行程失败')
      }

      // 轮询获取行程详情
      const tripId = data.data.id
      await pollTripStatus(tripId)
    } catch (err: any) {
      setError(err.message || '生成行程失败，请重试')
    } finally {
      setIsGenerating(false)
    }
  }

  const pollTripStatus = async (tripId: string) => {
    const token = localStorage.getItem('token')
    if (!token) return

    const maxAttempts = 30 // 最多轮询30次
    let attempts = 0

    const poll = async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/trips/${tripId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (data.success) {
          const trip = data.data
          if (trip.status === 'completed') {
            setCurrentTrip(trip)
            return
          } else if (trip.status === 'failed') {
            setError('行程生成失败，请重试')
            return
          }
        }

        // 继续轮询
        attempts++
        if (attempts < maxAttempts) {
          setTimeout(poll, 2000) // 每2秒轮询一次
        } else {
          setError('生成超时，请重试')
        }
      } catch (error) {
        console.error('轮询行程状态错误:', error)
        setError('获取行程状态失败')
      }
    }

    poll()
  }

  const handlePreferenceToggle = (pref: string) => {
    setFormData((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(pref)
        ? prev.preferences.filter((p) => p !== pref)
        : [...prev.preferences, pref],
    }))
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'attraction': return '🏛️'
      case 'restaurant': return '🍽️'
      case 'hotel': return '🏨'
      case 'transport': return '🚗'
      case 'shopping': return '🛍️'
      case 'entertainment': return '🎭'
      default: return '📍'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'attraction': return 'bg-blue-100 text-blue-800'
      case 'restaurant': return 'bg-orange-100 text-orange-800'
      case 'hotel': return 'bg-purple-100 text-purple-800'
      case 'transport': return 'bg-green-100 text-green-800'
      case 'shopping': return 'bg-pink-100 text-pink-800'
      case 'entertainment': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">规划您的旅程</h1>
        <p className="text-gray-600">填写以下信息，AI 为您生成专属行程</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left: Form */}
        <Card variant="default" className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-2">
                目的地
              </label>
              <div className="relative">
                <Input
                  id="destination"
                  placeholder="例如：成都、西安、杭州"
                  value={formData.destination}
                  onChange={(e) =>
                    setFormData({ ...formData, destination: e.target.value })
                  }
                  required
                  className="pr-28"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCitiesModal(true)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white hover:bg-gray-50"
                >
                  <MapPin className="h-4 w-4 mr-1" />
                  选择城市
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                id="startDate"
                label="开始日期"
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                required
              />
              <Input
                id="endDate"
                label="结束日期"
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                required
              />
            </div>

            <Input
              id="budget"
              label="预算（元）"
              type="number"
              placeholder="3000"
              value={formData.budget.toString()}
              onChange={(e) =>
                setFormData({ ...formData, budget: Number(e.target.value) })
              }
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                旅行偏好
              </label>
              <div className="flex flex-wrap gap-2">
                {preferenceOptions.map((pref) => (
                  <Badge
                    key={pref}
                    variant={formData.preferences.includes(pref) ? 'primary' : 'gray'}
                    size="lg"
                    className="cursor-pointer transition-all hover:scale-105"
                    onClick={() => handlePreferenceToggle(pref)}
                  >
                    {pref}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                节奏
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'relaxed', label: '轻松', color: 'bg-apple-forest' },
                  { value: 'standard', label: '标准', color: 'bg-apple-blue' },
                  { value: 'intensive', label: '紧凑', color: 'bg-apple-sunset' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        pace: option.value as 'relaxed' | 'standard' | 'intensive',
                      })
                    }
                    className={`rounded-xl py-2 text-sm font-medium transition-all ${
                      formData.pace === option.value
                        ? `${option.color} text-white shadow-lg`
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  正在生成...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  生成行程
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Right: Preview */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">行程预览</h2>
          {isGenerating ? (
            <Card variant="default" className="p-8">
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-apple-purple mb-4" />
                <p className="text-gray-600">AI 正在为您生成行程...</p>
                <p className="text-sm text-gray-500 mt-2">这可能需要几秒钟时间</p>
              </div>
            </Card>
          ) : currentTrip ? (
            <div className="space-y-6">
              {/* 地图 */}
              <Card variant="default" className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Map className="h-5 w-5 text-apple-indigo" />
                  <h3 className="text-lg font-semibold text-gray-900">行程地图</h3>
                </div>
                <TripMap days={currentTrip.days} height="400px" />
              </Card>

              {/* 行程概览 */}
              <Card variant="elevated" className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-apple-coral" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    {currentTrip.input.destination}
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{currentTrip.input.startDate} 至 {currentTrip.input.endDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span>预算：¥{currentTrip.input.budget}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>节奏：{currentTrip.input.pace === 'relaxed' ? '轻松' : currentTrip.input.pace === 'standard' ? '标准' : '紧凑'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    <span>{currentTrip.days.length} 天行程</span>
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <Badge variant="success" size="md">
                    ✓ 行程已生成完成
                  </Badge>
                </div>
              </Card>

              {/* 每日行程 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">每日行程</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedDay('all')}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedDay === 'all'
                          ? 'bg-gray-800 text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      全部天数
                    </button>
                    {currentTrip.days.map((day) => (
                      <button
                        key={day.dayIndex}
                        onClick={() => setSelectedDay(day.dayIndex)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                          selectedDay === day.dayIndex
                            ? 'text-white shadow-md'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        style={{
                          backgroundColor: selectedDay === day.dayIndex ? dayColors[day.dayIndex] || '#007AFF' : undefined,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: dayColors[day.dayIndex] || '#007AFF' }}
                        />
                        第{day.dayIndex}天
                      </button>
                    ))}
                  </div>
                </div>
                
                {currentTrip.days
                  .filter((day) => selectedDay === 'all' || day.dayIndex === selectedDay)
                  .map((day) => (
                    <Card key={day.id} variant="default" className="p-6 border-l-4" style={{ borderLeftColor: dayColors[day.dayIndex] || '#007AFF' }}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: dayColors[day.dayIndex] || '#007AFF' }}
                          />
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900">
                              第{day.dayIndex}天 - {day.title}
                            </h4>
                            <p className="text-sm text-gray-600">{day.date}</p>
                          </div>
                        </div>
                        <Badge variant="primary" size="md" style={{ backgroundColor: dayColors[day.dayIndex] || '#007AFF' }}>
                          ¥{day.dayBudget}
                        </Badge>
                      </div>
                      <p className="text-gray-700 mb-4">{day.summary}</p>
                      
                      <div className="space-y-3">
                        {day.items.map((item) => (
                          <div key={item.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                            <div className="text-2xl">{getCategoryIcon(item.category)}</div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900">{item.placeName}</span>
                                <Badge variant="gray" size="sm" className={getCategoryColor(item.category)}>
                                  {item.category}
                                </Badge>
                                {item.rating && (
                                  <div className="flex items-center gap-1">
                                    <Star className="h-3 w-3 text-yellow-400 fill-current" />
                                    <span className="text-xs text-gray-600">{item.rating}</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600 mb-1">
                                <span>{item.startTime} - {item.endTime}</span>
                                <span>¥{item.estimatedCost}</span>
                              </div>
                              {item.address && (
                                <p className="text-xs text-gray-500 mb-1">{item.address}</p>
                              )}
                              <p className="text-sm text-gray-700">{item.notes}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
              </div>

              {/* 预算拆分 */}
              <Card variant="default" className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">预算拆分</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">交通</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.transportation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">住宿</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.accommodation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">餐饮</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.food}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">景点</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.attractions}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">购物</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.shopping}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">娱乐</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.entertainment}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">其他</span>
                      <span className="font-medium">¥{currentTrip.budgetBreakdown.other}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="font-semibold text-gray-900">总计</span>
                      <span className="font-semibold text-gray-900">¥{currentTrip.budgetBreakdown.total}</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* 旅行建议 */}
              <Card variant="default" className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">旅行建议</h3>
                <div className="space-y-3">
                  {currentTrip.tips.map((tip, index) => (
                    <div key={index} className={`flex items-start gap-3 p-3 rounded-xl ${index % 4 === 0 ? 'bg-blue-50' : index % 4 === 1 ? 'bg-purple-50' : index % 4 === 2 ? 'bg-apple-mint/10' : 'bg-apple-sunset/10'}`}>
                          <div className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium ${index % 4 === 0 ? 'bg-blue-100 text-blue-600' : index % 4 === 1 ? 'bg-purple-100 text-purple-600' : index % 4 === 2 ? 'bg-apple-mint/30 text-apple-forest' : 'bg-apple-sunset/30 text-apple-sunset-dark'}`}>
                            {index + 1}
                          </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900">{tip.title}</h4>
                          <Badge 
                            variant={tip.priority === 'high' ? 'error' : tip.priority === 'medium' ? 'warning' : 'gray'} 
                            size="sm"
                          >
                            {tip.priority === 'high' ? '重要' : tip.priority === 'medium' ? '建议' : '提示'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700">{tip.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ) : (
            <Card variant="default" className="p-8">
              <div className="text-center py-12">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mx-auto mb-4">
                  <MapPin className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500">
                  填写左侧表单并点击"生成行程"，<br />
                  即可在此预览结果
                </p>
              </div>
            </Card>
          )}
            {/* 城市选择弹窗 */}
    {showCitiesModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowCitiesModal(false)}
        />
        <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* 弹窗头部 */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">选择目的地城市</h3>
              <button
                onClick={() => setShowCitiesModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-1">共支持 {cities.length} 个城市</p>
            
            {/* 搜索框 */}
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="搜索城市名称..."
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* 城市列表 */}
          <div className="max-h-[500px] overflow-y-auto p-2">
            {filteredCities.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>未找到匹配的城市</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredCities.map((city) => (
                  <button
                    key={city.name}
                    onClick={() => selectCity(city.name)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors text-left group"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{city.name}</span>
                        <Badge variant="gray" size="sm">{city.attractionCount} 个景点</Badge>
                      </div>
                      <p className="text-sm text-gray-500">{city.description}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-gray-500 transition-colors" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 弹窗底部 */}
          <div className="p-4 border-t border-gray-100 bg-gray-50">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowCitiesModal(false)}
            >
              关闭
            </Button>
          </div>
        </div>
      </div>
    )}
    </div>
  </div>
</div>
  )
}