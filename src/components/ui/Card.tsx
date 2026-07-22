import { cn } from '@/lib/utils'
import { HTMLAttributes, forwardRef } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass' | 'glass-thick' | 'outline'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hover?: boolean
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', hover = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          // 基础样式
          'rounded-apple-lg',
          'transition-all duration-300 ease-spring',
          // 变体样式
          {
            // 默认卡片 - 白色背景，细边框
            'bg-white border border-apple-gray-200': variant === 'default',
            // 浮起卡片 - 阴影层次
            'bg-white shadow-md': variant === 'elevated',
            // 玻璃拟态 - 轻薄材质
            'glass-card': variant === 'glass',
            // 玻璃拟态 - 厚材质
            'material-thick border border-white/20': variant === 'glass-thick',
            // 轮廓卡片 - 无背景，仅边框
            'bg-transparent border-2 border-apple-gray-200': variant === 'outline',
          },
          // 悬停效果
          hover && {
            'hover:shadow-lg hover:-translate-y-1': variant === 'elevated',
            'hover:bg-white/90 hover:shadow-lg': variant === 'glass',
            'hover:border-apple-gray-300': variant === 'outline',
            'hover:border-apple-gray-300 hover:shadow-md': variant === 'default',
          },
          // 内边距
          {
            'p-0': padding === 'none',
            'p-4': padding === 'sm',
            'p-6': padding === 'md',
            'p-8': padding === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'

export default Card
