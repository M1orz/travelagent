import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Map, Plane, History, Settings, Menu, User, LogOut, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

const navItems = [
  { label: '首页', path: '/', icon: null },
  { label: '规划', path: '/planner', icon: Map, requiresAuth: true },
  { label: '历史', path: '/history', icon: History, requiresAuth: true },
  { label: '管理', path: '/admin', icon: Settings, requiresAuth: true, requiresAdmin: true },
]

export default function Header() {
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const navigate = useNavigate()

  // 监听滚动，添加材质效果
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMenuOpen(false)
  }

  // 根据认证状态和管理员权限过滤导航项
  const visibleNavItems = navItems.filter(item => {
    if (item.requiresAdmin) {
      return isAuthenticated && user?.email === 'admin@example.com'
    }
    return !item.requiresAuth || isAuthenticated
  })

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300 ease-spring',
        isScrolled
          ? 'material-regular border-b border-apple-gray-200/50 shadow-sm'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-80 active:opacity-60"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-apple bg-gradient-to-br from-apple-indigo via-apple-purple to-apple-coral shadow-lg">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-apple-gray-900 tracking-tight">
              TravelAgent
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 rounded-apple px-4 py-2 text-sm font-medium',
                    'transition-all duration-200 ease-spring',
                    'active:scale-[0.97]',
                    isActive
                      ? 'bg-apple-blue text-white shadow-lg shadow-blue-500/25'
                      : 'text-apple-gray-600 hover:bg-apple-gray-100 hover:text-apple-gray-900'
                  )}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* User Menu or Login/Register */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 rounded-apple bg-apple-gray-100">
                  <User className="h-4 w-4 text-apple-gray-600" />
                  <span className="text-sm font-medium text-apple-gray-900">{user?.username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className={cn(
                    'flex items-center gap-2 rounded-apple px-4 py-2 text-sm font-medium',
                    'text-apple-gray-600 transition-all duration-200 ease-spring',
                    'hover:bg-apple-gray-100 hover:text-apple-gray-900',
                    'active:scale-[0.97]'
                  )}
                >
                  <LogOut className="h-4 w-4" />
                  登出
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    'rounded-apple px-4 py-2 text-sm font-medium',
                    'text-apple-gray-600 transition-all duration-200 ease-spring',
                    'hover:bg-apple-gray-100 hover:text-apple-gray-900',
                    'active:scale-[0.97]'
                  )}
                >
                  登录
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    'rounded-apple bg-apple-indigo px-4 py-2 text-sm font-medium text-white',
                    'shadow-lg shadow-indigo-500/25 transition-all duration-200 ease-spring',
                    'hover:bg-apple-indigo-dark hover:shadow-xl',
                    'active:scale-[0.97]'
                  )}
                >
                  注册
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-apple md:hidden',
              'transition-all duration-200 ease-spring',
              'hover:bg-apple-gray-100 active:scale-[0.97]'
            )}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5 text-apple-gray-600" />
            ) : (
              <Menu className="h-5 w-5 text-apple-gray-600" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="flex flex-col gap-1.5 pb-4 md:hidden animate-fade-in-up">
            {visibleNavItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 rounded-apple px-4 py-3 text-base font-medium',
                    'transition-all duration-200 ease-spring',
                    'active:scale-[0.98]',
                    isActive
                      ? 'bg-apple-blue text-white shadow-lg shadow-blue-500/25'
                      : 'text-apple-gray-600 hover:bg-apple-gray-100 hover:text-apple-gray-900'
                  )}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {Icon && <Icon className="h-5 w-5" />}
                  {item.label}
                </Link>
              )
            })}

            {/* Mobile User Menu */}
            <div className="border-t border-apple-gray-200 mt-2 pt-2">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 px-4 py-3 text-base font-medium text-apple-gray-900">
                    <User className="h-5 w-5 text-apple-gray-500" />
                    {user?.username}
                  </div>
                  <button
                    onClick={handleLogout}
                    className={cn(
                      'flex items-center gap-3 rounded-apple px-4 py-3 text-base font-medium w-full',
                      'text-apple-gray-600 transition-all duration-200 ease-spring',
                      'hover:bg-apple-gray-100 active:scale-[0.98]'
                    )}
                  >
                    <LogOut className="h-5 w-5" />
                    登出
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={cn(
                      'flex items-center gap-3 rounded-apple px-4 py-3 text-base font-medium',
                      'text-apple-gray-600 transition-all duration-200 ease-spring',
                      'hover:bg-apple-gray-100 active:scale-[0.98]'
                    )}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className={cn(
                      'flex items-center justify-center rounded-apple bg-apple-indigo px-4 py-3 text-base font-medium text-white mt-2',
                      'shadow-lg shadow-indigo-500/25 transition-all duration-200 ease-spring',
                      'hover:bg-apple-indigo-dark active:scale-[0.98]'
                    )}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    注册
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
