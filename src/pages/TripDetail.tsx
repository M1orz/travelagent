import { useParams, Link } from 'react-router-dom'
import { Calendar, MapPin, DollarSign, Download, Share2, ArrowLeft } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { mockTripPlan } from '@/data/mockTrips'

const categoryColors: Record<string, 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'sunset' | 'forest' | 'mint' | 'coral' | 'indigo' | 'amber' | 'lavender'> = {
  '交通': 'forest',
  '景点': 'indigo',
  '美食': 'sunset',
  '住宿': 'lavender',
  '购物': 'coral',
  '娱乐': 'amber',
}

export default function TripDetail() {
  const { id } = useParams()
  const trip = mockTripPlan // 使用 Mock 数据

  // 计算总预算和分类预算
  const totalBudget = trip.days.reduce((sum, day) => sum + day.dayBudget, 0)
  const budgetByCategory = trip.days.reduce((acc, day) => {
    day.items.forEach((item) => {
      acc[item.category] = (acc[item.category] || 0) + item.estimatedCost
    })
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link
        to="/history"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>返回历史记录</span>
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-apple-indigo to-apple-coral text-white">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{trip.destination}之旅</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{trip.startDate} 至 {trip.endDate}</span>
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                <span>预算 ¥{trip.budget}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Day by Day */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold text-gray-900">每日行程</h2>
          {trip.days.map((day) => (
            <Card key={day.id} variant="elevated" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{day.title}</h3>
                <Badge variant="primary" size="md">
                  ¥{day.dayBudget}
                </Badge>
              </div>
              <p className="text-gray-600 mb-4">{day.summary}</p>
              <div className="space-y-3">
                {day.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="text-sm text-gray-500 min-w-[80px]">
                      {item.startTime} - {item.endTime}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{item.placeName}</span>
                        <Badge variant={categoryColors[item.category]} size="sm">
                          {item.category}
                        </Badge>
                      </div>
                      {item.notes && (
                        <p className="text-sm text-gray-600">{item.notes}</p>
                      )}
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      ¥{item.estimatedCost}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Right: Summary & Budget */}
        <div className="space-y-6">
          {/* Summary */}
          <Card variant="default" className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">行程摘要</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">总天数</span>
                <span className="font-medium text-gray-900">{trip.days.length} 天</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">总预算</span>
                <span className="font-medium text-gray-900">¥{totalBudget}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">节奏</span>
                <span className="font-medium text-gray-900">
                  {trip.pace === 'relaxed' ? '轻松' : trip.pace === 'standard' ? '标准' : '紧凑'}
                </span>
              </div>
            </div>
          </Card>

          {/* Budget Breakdown */}
          <Card variant="default" className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">预算拆分</h3>
            <div className="space-y-3">
              {Object.entries(budgetByCategory).map(([category, amount]) => (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={categoryColors[category]} size="sm">
                      {category}
                    </Badge>
                  </div>
                  <span className="font-medium text-gray-900">¥{amount}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-3 mt-3">
                <div className="flex justify-between text-base font-semibold">
                  <span className="text-gray-900">总计</span>
                  <span className="text-apple-sunset">¥{totalBudget}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" size="lg" className="flex-1">
              <Download className="mr-2 h-5 w-5" />
              导出
            </Button>
            <Button variant="secondary" size="lg" className="flex-1">
              <Share2 className="mr-2 h-5 w-5" />
              分享
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}