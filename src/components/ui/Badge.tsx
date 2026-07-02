import { cn } from '../../core/utils'
import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'default' | 'primary' | 'success' | 'warning'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        variant === 'default' &&
          'bg-[var(--color-surface-hover)] text-[var(--color-text-muted)]',
        variant === 'primary' &&
          'bg-[var(--color-primary-muted)] text-[var(--color-primary)]',
        variant === 'success' &&
          'bg-green-500/10 text-[var(--color-success)]',
        variant === 'warning' &&
          'bg-orange-500/10 text-[var(--color-priority-high)]',
        className,
      )}
    >
      {children}
    </span>
  )
}
