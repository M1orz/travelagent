import { cn } from '@/lib/utils'
import { HTMLAttributes, forwardRef } from 'react'

export interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'gray' | 'sunset' | 'forest' | 'mint' | 'coral' | 'indigo' | 'amber' | 'rose' | 'cyan' | 'lavender'
  size?: 'sm' | 'md' | 'lg'
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-full font-medium',
          'transition-colors duration-200 ease-spring',
          {
            'bg-apple-blue/10 text-apple-blue': variant === 'primary',
            'bg-apple-purple/10 text-apple-purple': variant === 'secondary',
            'bg-apple-green/10 text-apple-green': variant === 'success',
            'bg-apple-orange/10 text-apple-orange': variant === 'warning',
            'bg-apple-red/10 text-apple-red': variant === 'error',
            'bg-apple-gray-100 text-apple-gray-600': variant === 'gray',
            'bg-apple-sunset/10 text-apple-sunset': variant === 'sunset',
            'bg-apple-forest/10 text-apple-forest': variant === 'forest',
            'bg-apple-mint/10 text-apple-mint': variant === 'mint',
            'bg-apple-coral/10 text-apple-coral': variant === 'coral',
            'bg-apple-indigo/10 text-apple-indigo': variant === 'indigo',
            'bg-apple-amber/10 text-apple-amber': variant === 'amber',
            'bg-apple-rose/10 text-apple-rose': variant === 'rose',
            'bg-apple-cyan/10 text-apple-cyan': variant === 'cyan',
            'bg-apple-lavender/10 text-apple-purple': variant === 'lavender',
          },
          {
            'px-2 py-0.5 text-xs': size === 'sm',
            'px-3 py-1 text-sm': size === 'md',
            'px-4 py-1.5 text-base': size === 'lg',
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

Badge.displayName = 'Badge'

export default Badge
