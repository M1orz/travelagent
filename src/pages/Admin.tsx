import { useState, useEffect } from 'react'
import { TrendingUp, Users, Calendar, Mail, Clock, AlertCircle } from 'lucide-react'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'

interface User {
  id: string
  username: string
  email: string
  created_at: string
  trip_count: number
}

interface Stats {
  total_users: number
  total_trips: number
  active_users: number
  trips_by_status: {
    draft: number
    completed: number
    failed: number
  }
}

export default function Admin() {
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('未登录，请先登录')
        setLoading(false)
        return
      }

      // 获取用户列表
      const usersRes = await fetch('http://localhost:3001/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const usersData = await usersRes.json()
      
      if (!usersRes.ok) {
        if (usersRes.status === 403) {
          setError('权限不足，只有管理员可以访问后台数据')
        } else {
          setError(usersData.error || '获取数据失败')
        }
        setLoading(false)
        return
      }

      if (usersData.success) {
        setUsers(usersData.data)
      }

      // 获取统计信息
      const statsRes = await fetch('http://localhost:3001/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const statsData = await statsRes.json()
      
      if (!statsRes.ok) {
        if (statsRes.status === 403) {
          setError('权限不足，只有管理员可以访问后台数据')
        } else {
          setError(statsData.error || '获取数据失败')
        }
        setLoading(false)
        return
      }

      if (statsData.success) {
        setStats(statsData.data)
      }
    } catch (error) {
      console.error('获取数据错误:', error)
      setError('网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-apple-purple mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card variant="elevated" className="p-8 max-w-md mx-auto">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">访问受限</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <p className="text-sm text-gray-500">
              如需访问管理后台，请使用管理员账号登录
            </p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">管理后台</h1>
        <p className="text-gray-600">查看平台运营数据和用户信息</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card variant="elevated" className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-apple-indigo to-apple-purple text-white">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600">总用户数</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_users}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-apple-forest to-apple-mint text-white">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600">活跃用户</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active_users}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-apple-coral to-apple-rose text-white">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600">总行程数</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_trips}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-apple-sunset to-apple-amber text-white">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600">完成行程</p>
                <p className="text-2xl font-bold text-gray-900">{stats.trips_by_status.completed}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Users List */}
      <Card variant="default" className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <Users className="h-5 w-5 text-apple-indigo" />
          <h2 className="text-lg font-semibold text-gray-900">用户列表</h2>
          <Badge variant="primary" size="md" className="ml-2">
            共 {users.length} 人
          </Badge>
        </div>

        {users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">用户名</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">邮箱</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">注册时间</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">行程数</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">状态</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-full text-white text-sm font-medium ${users.indexOf(user) % 5 === 0 ? 'bg-gradient-to-br from-apple-indigo to-apple-purple' : users.indexOf(user) % 5 === 1 ? 'bg-gradient-to-br from-apple-sunset to-apple-amber' : users.indexOf(user) % 5 === 2 ? 'bg-gradient-to-br from-apple-forest to-apple-mint' : users.indexOf(user) % 5 === 3 ? 'bg-gradient-to-br from-apple-coral to-apple-rose' : 'bg-gradient-to-br from-apple-cyan to-apple-teal'}`}>
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{user.username}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4" />
                        <span>{user.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {new Date(user.created_at).toLocaleString('zh-CN')}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <Badge variant={user.trip_count > 0 ? 'success' : 'gray'} size="md">
                        {user.trip_count} 个
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <Badge variant={user.trip_count > 0 ? 'success' : 'gray'} size="sm">
                        {user.trip_count > 0 ? '活跃' : '新用户'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">暂无用户数据</p>
          </div>
        )}
      </Card>
    </div>
  )
}