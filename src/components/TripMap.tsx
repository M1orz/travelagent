import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ItineraryDay } from '@/types/trip'

// 修复 Leaflet 默认图标问题
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// 自定义标记图标
const createCustomIcon = (color: string, index: number) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: bold;
          font-size: 12px;
        ">${index}</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  })
}

// 类别颜色映射
const categoryColors: Record<string, string> = {
  attraction: '#3F51B5',
  restaurant: '#FF6B35',
  hotel: '#CE93D8',
  transport: '#2E7D32',
  shopping: '#FF6B6B',
  entertainment: '#FFC107',
}

// 类别图标
const categoryIcons: Record<string, string> = {
  attraction: '🏛️',
  restaurant: '🍽️',
  hotel: '🏨',
  transport: '🚗',
  shopping: '🛍️',
  entertainment: '🎭',
}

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

// 地图自适应组件
function MapBounds({ points }: { points: Array<[number, number]> }) {
  const map = useMap()

  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points)
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [map, points])

  return null
}

interface TripMapProps {
  days: ItineraryDay[]
  height?: string
}

export default function TripMap({ days, height = '500px' }: TripMapProps) {
  const mapRef = useRef<L.Map>(null)
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all')

  // 收集所有有坐标的地点
  const allPoints: Array<{
    lat: number
    lng: number
    name: string
    category: string
    dayIndex: number
    time: string
    address?: string
    notes?: string
    cost?: number
  }> = []

  days.forEach((day) => {
    day.items.forEach((item) => {
      if (item.latitude && item.longitude) {
        allPoints.push({
          lat: item.latitude,
          lng: item.longitude,
          name: item.placeName,
          category: item.category,
          dayIndex: day.dayIndex,
          time: `${item.startTime} - ${item.endTime}`,
          address: item.address,
          notes: item.notes,
          cost: item.estimatedCost,
        })
      }
    })
  })

  // 根据选中的天数过滤点位
  const filteredPoints = selectedDay === 'all'
    ? allPoints
    : allPoints.filter((p) => p.dayIndex === selectedDay)

  // 按天分组的路径点
  const dayPaths = days.map((day) => {
    const pathPoints = day.items
      .filter((item) => item.latitude && item.longitude)
      .map((item) => [item.latitude!, item.longitude!] as [number, number])
    return {
      dayIndex: day.dayIndex,
      points: pathPoints,
      color: dayColors[day.dayIndex] || `hsl(${(day.dayIndex * 60) % 360}, 70%, 50%)`,
    }
  })

  // 根据选中的天数过滤路径
  const filteredPaths = selectedDay === 'all'
    ? dayPaths
    : dayPaths.filter((p) => p.dayIndex === selectedDay)

  // 计算地图中心点
  const centerLat = allPoints.length > 0
    ? allPoints.reduce((sum, p) => sum + p.lat, 0) / allPoints.length
    : 30.5728
  const centerLng = allPoints.length > 0
    ? allPoints.reduce((sum, p) => sum + p.lng, 0) / allPoints.length
    : 104.0668

  const boundsPoints = filteredPoints.map((p) => [p.lat, p.lng] as [number, number])

  if (allPoints.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center bg-gray-100 rounded-apple-lg"
      >
        <p className="text-gray-500">暂无地点坐标数据</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col rounded-apple-lg overflow-hidden shadow-md" style={{ height }}>
      {/* 天数切换标签 */}
      <div className="flex items-center gap-2 p-3 bg-white border-b border-gray-100">
        <button
          onClick={() => setSelectedDay('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
            selectedDay === 'all'
              ? 'bg-gray-800 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部天数
        </button>
        {days.map((day) => (
          <button
            key={day.dayIndex}
            onClick={() => setSelectedDay(day.dayIndex)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
              selectedDay === day.dayIndex
                ? 'text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={{
              backgroundColor: selectedDay === day.dayIndex ? dayColors[day.dayIndex] || '#007AFF' : undefined,
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: dayColors[day.dayIndex] || '#007AFF' }}
            />
            第{day.dayIndex}天
          </button>
        ))}
      </div>

      {/* 地图 */}
      <div className="flex-1">
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
        >
          <TileLayer
            attribution='© 高德地图'
            url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}"
            subdomains={['1', '2', '3', '4']}
          />

          {boundsPoints.length > 0 && <MapBounds points={boundsPoints} />}

          {/* 绘制每日路径 */}
          {filteredPaths.map((dayPath) => (
            dayPath.points.length > 1 && (
              <Polyline
                key={dayPath.dayIndex}
                positions={dayPath.points}
                color={dayPath.color}
                weight={3}
                opacity={0.7}
                dashArray="10, 10"
              />
            )
          ))}

          {/* 标记点 */}
          {filteredPoints.map((point, index) => (
            <Marker
              key={`${point.dayIndex}-${index}`}
              position={[point.lat, point.lng]}
              icon={createCustomIcon(
                categoryColors[point.category] || '#E91E63',
                index + 1
              )}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">
                      {categoryIcons[point.category] || '📍'}
                    </span>
                    <div>
                      <h4 className="font-semibold text-gray-900">{point.name}</h4>
                      <p className="text-xs text-gray-500">
                        第{point.dayIndex}天 · {point.time}
                      </p>
                    </div>
                  </div>
                  {point.address && (
                    <p className="text-xs text-gray-600 mb-1">📍 {point.address}</p>
                  )}
                  {point.notes && (
                    <p className="text-xs text-gray-700 mb-1">{point.notes}</p>
                  )}
                  {point.cost && (
                    <p className="text-xs font-medium text-apple-forest">
                      💰 预估费用: ¥{point.cost}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}