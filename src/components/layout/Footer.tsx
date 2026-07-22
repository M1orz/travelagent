import { Link } from 'react-router-dom'
import { Github, Twitter, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-gray-200/50 bg-white/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          {/* Logo & Description */}
          <div className="flex flex-col items-center gap-2 md:items-start">
            <h3 className="text-lg font-bold text-gray-900">TravelAgent</h3>
            <p className="text-sm text-gray-600">智能旅游规划，让旅行更简单</p>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-wrap justify-center gap-6">
            <Link to="/" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              首页
            </Link>
            <Link to="/planner" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              规划
            </Link>
            <Link to="/history" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              历史
            </Link>
            <Link to="/admin" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              管理
            </Link>
          </nav>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-all hover:bg-gray-200 hover:text-gray-900"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-all hover:bg-gray-200 hover:text-gray-900"
              aria-label="Twitter"
            >
              <Twitter className="h-5 w-5" />
            </a>
            <a
              href="#"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-all hover:bg-gray-200 hover:text-gray-900"
              aria-label="Email"
            >
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 border-t border-gray-200 pt-6 text-center">
          <p className="text-sm text-gray-500">
            © 2026 TravelAgent. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}