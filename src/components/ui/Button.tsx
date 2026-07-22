import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, forwardRef } from 'react'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'sunset' | 'forest' | 'mint' | 'coral' | 'indigo'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth = false, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          // 基础样式
          'inline-flex items-center justify-center font-medium',
          'rounded-apple-lg',
          // 弹簧动画 - 使用 Apple 标准缓动曲线
          'transition-all duration-200 ease-spring',
          // 按压反馈 - 即时响应，pointer-down 触发
          'active:scale-[0.97] active:transition-transform active:duration-100',
          // 禁用状态
          'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
          // 焦点样式 - 键盘导航支持
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-blue focus-visible:ring-offset-2',
          // 全宽选项
          fullWidth && 'w-full',
          // 变体样式
          {
            'bg-apple-blue text-white shadow-lg shadow-blue-500/25 hover:bg-apple-blue-dark hover:shadow-xl':
              variant === 'primary',
            'bg-apple-purple text-white shadow-lg shadow-purple-500/25 hover:bg-apple-purple-dark hover:shadow-xl':
              variant === 'secondary',
            'border-2 border-apple-gray-300 bg-white text-apple-gray-700 hover:border-apple-blue hover:text-apple-blue hover:shadow-md':
              variant === 'outline',
            'bg-transparent text-apple-gray-700 hover:bg-apple-gray-100 active:bg-apple-gray-200':
              variant === 'ghost',
            'bg-apple-red text-white shadow-lg shadow-red-500/25 hover:bg-[#D70015] hover:shadow-xl':
              variant === 'destructive',
            'bg-apple-sunset text-white shadow-lg shadow-orange-500/25 hover:bg-apple-sunset-dark hover:shadow-xl':
              variant === 'sunset',
            'bg-apple-forest text-white shadow-lg shadow-green-500/25 hover:bg-apple-forest-light hover:shadow-xl':
              variant === 'forest',
            'bg-apple-mint text-white shadow-lg shadow-teal-500/25 hover:bg-apple-mint-light hover:shadow-xl':
              variant === 'mint',
            'bg-apple-coral text-white shadow-lg shadow-pink-500/25 hover:bg-apple-coral-dark hover:shadow-xl':
              variant === 'coral',
            'bg-apple-indigo text-white shadow-lg shadow-indigo-500/25 hover:bg-apple-indigo-dark hover:shadow-xl':
              variant === 'indigo',
          },
          // 尺寸样式
          {
            'px-4 py-2 text-sm gap-1.5': size === 'sm',
            'px-6 py-3 text-base gap-2': size === 'md',
            'px-8 py-4 text-lg gap-2.5': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
