import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Calendar, DollarSign, Eye, RotateCcw, Trash2 } from 'lucide-react'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { mockHistoryItems } from '@/data/mockTrips'

export default function History() {
  const [searchQuery, setSearchQuery] = useState('')
  const [historyItems] = useState(mockHistoryItems)

  const filteredItems = historyItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.destination.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">历史记录</h1>
        <p className="text-gray-600">查看和管理您的旅行计划</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            placeholder="搜索目的地或标题..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* History List */}
      {filteredItems.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <Card key={item.id} variant="elevated" className="p-6 hover:shadow-2xl transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#007AFF] to-[#5856D6] text-white">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    <p className="text-sm text-gray-600">{item.destination}</p>
                  </div>
                </div>
                <Badge
                  variant={item.status === 'completed' ? 'success' : 'error'}
                  size="sm"
                >
                  {item.status === 'completed' ? '已完成' : '失败'}
                </Badge>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{item.startDate} 至 {item.endDate}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <DollarSign className="h-4 w-4" />
                  <span>预算: ¥{item.budget}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Link to={`/trips/${item.id}`} className="flex-1">
                  <Button variant="primary" size="sm" className="w-full">
                    <Eye className="mr-1 h-4 w-4" />
                    查看
                  </Button>
                </Link>
                <Button variant="outline" size="sm">
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card variant="default" className="p-12">
          <div className="text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mx-auto mb-4">
              <Search className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500">
              {searchQuery
                ? `未找到包含 "${searchQuery}" 的记录`
                : '暂无历史记录'}
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}