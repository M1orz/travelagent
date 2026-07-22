import { Link } from 'react-router-dom'
import { Map, Calendar, DollarSign, Sparkles, ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'

const features = [
  {
    icon: Map,
    title: '智能规划',
    description: '基于您的偏好和预算，自动生成最优行程路线',
    gradient: 'from-apple-blue to-apple-indigo',
  },
  {
    icon: Calendar,
    title: '灵活调整',
    description: '随时调整行程安排，一键重新生成方案',
    gradient: 'from-apple-sunset to-apple-amber',
  },
  {
    icon: DollarSign,
    title: '预算控制',
    description: '详细的预算拆分，让您的旅行花费一目了然',
    gradient: 'from-apple-forest to-apple-mint',
  },
  {
    icon: Sparkles,
    title: '个性化推荐',
    description: '根据您的喜好，推荐最适合的景点和美食',
    gradient: 'from-apple-coral to-apple-rose',
  },
]

const demoFeatures = [
  '智能生成每日行程',
  '详细的预算拆分',
  '一键导出分享',
  '历史记录管理',
]

export default function Home() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // 页面加载后触发入场动画
    const timer = setTimeout(() => setIsVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-apple-gray-50 to-white">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className={`text-center transition-all duration-700 ease-spring ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <Badge variant="primary" size="lg" className="mb-6 animate-fade-in-scale">
            全新上线
          </Badge>
          <h1 className="text-display-large text-apple-gray-900 mb-6">
            让 AI 为您规划
            <br />
            <span className="text-gradient">完美旅程</span>
          </h1>
          <p className="text-body-large text-apple-gray-600 mb-8 max-w-2xl mx-auto">
            只需输入目的地和预算，AI 自动生成详细行程
            <br />
            省时省心，让旅行更简单
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/planner">
              <Button size="lg" className="group">
                开始规划
                <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 ease-spring group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/history">
              <Button variant="outline" size="lg">
                查看历史
              </Button>
            </Link>
          </div>
        </div>

        {/* Demo Image */}
        <div className={`mt-16 relative max-w-4xl mx-auto transition-all duration-700 ease-spring delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* 背景光晕 */}
          <div className="absolute inset-0 bg-gradient-to-r from-apple-blue/20 to-apple-purple/20 rounded-apple-xl blur-3xl scale-105" />

          <Card variant="elevated" className="relative p-8 bg-white overflow-hidden">
            {/* 卡片内部装饰 */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-apple-blue/5 to-apple-purple/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <div className="grid md:grid-cols-2 gap-8 relative">
              <div>
                <h3 className="text-heading-1 text-apple-gray-900 mb-4">成都4日美食文化之旅</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-body-default text-apple-gray-600">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-blue/10">
                      <Calendar className="h-4 w-4 text-apple-blue" />
                    </div>
                    <span>2026-05-01 至 2026-05-04</span>
                  </div>
                  <div className="flex items-center gap-3 text-body-default text-apple-gray-600">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-green/10">
                      <DollarSign className="h-4 w-4 text-apple-green" />
                    </div>
                    <span>总预算: ¥3,500</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {demoFeatures.map((feature, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-3 text-body-default text-apple-gray-700 transition-all duration-500 ease-spring ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}
                    style={{ transitionDelay: `${300 + index * 100}ms` }}
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-apple-green/10">
                      <Check className="h-3.5 w-3.5 text-apple-green" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 bg-white">
        <div className={`text-center mb-12 transition-all duration-700 ease-spring ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="text-display-small text-apple-gray-900 mb-4">核心功能</h2>
          <p className="text-body-large text-apple-gray-600">为您提供全方位的旅行规划服务</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className={`transition-all duration-700 ease-spring ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${400 + index * 100}ms` }}
              >
                <Card
                  variant="default"
                  hover
                  className="p-6 h-full cursor-pointer group"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-apple bg-gradient-to-br ${feature.gradient} text-white mb-4 shadow-lg transition-transform duration-300 ease-spring group-hover:scale-110`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="text-heading-3 text-apple-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-body-small text-apple-gray-600">{feature.description}</p>
                  </div>
                </Card>
              </div>
            )
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className={`transition-all duration-700 ease-spring delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <Card
            variant="glass"
            className="p-12 text-center bg-gradient-to-r from-apple-indigo via-apple-purple to-apple-coral overflow-hidden relative"
          >
            {/* 背景装饰 */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            </div>

            <div className="relative">
              <h2 className="text-display-small text-white mb-4">准备好开始您的旅程了吗？</h2>
              <p className="text-body-large text-white/80 mb-8">立即体验 AI 智能规划，让旅行更轻松</p>
              <Link to="/planner">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white/95 text-apple-blue border-white hover:bg-white hover:shadow-xl group"
                >
                  立即开始
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-200 ease-spring group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </div>
  )
}
