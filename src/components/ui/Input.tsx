import { cn } from '@/lib/utils'
import { InputHTMLAttributes, forwardRef } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-apple-gray-700 mb-2"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-apple-gray-400">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            className={cn(
              // 基础样式
              'w-full rounded-apple border bg-white px-4 py-3 text-base',
              'placeholder:text-apple-gray-400',
              // 弹簧动画
              'transition-all duration-200 ease-spring',
              // 悬停状态
              'hover:border-apple-gray-400',
              // 焦点状态 - Apple 风格蓝色光环
              'focus:border-apple-blue focus:outline-none focus:ring-4 focus:ring-apple-blue/15',
              // 禁用状态
              'disabled:cursor-not-allowed disabled:bg-apple-gray-50 disabled:text-apple-gray-500',
              // 图标存在时的左内边距
              icon && 'pl-11',
              // 错误状态
              error
                ? 'border-apple-red focus:border-apple-red focus:ring-apple-red/15'
                : 'border-apple-gray-300',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 text-sm text-apple-red flex items-center gap-1">
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
