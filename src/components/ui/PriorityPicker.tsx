import { PRIORITY_CONFIG, PRIORITIES } from '../../core/constants'
import type { Priority } from '../../core/types'
import { cn } from '../../core/utils'

interface PriorityPickerProps {
  value: Priority
  onChange: (priority: Priority) => void
  compact?: boolean
}

export function PriorityPicker({ value, onChange, compact }: PriorityPickerProps) {
  return (
    <div className={cn('flex gap-1', compact ? 'flex-row' : 'flex-col')}>
      {PRIORITIES.filter((p) => p !== 'none').map((priority) => {
        const config = PRIORITY_CONFIG[priority]
        return (
          <button
            key={priority}
            type="button"
            onClick={() => onChange(priority)}
            className={cn(
              'flex items-center gap-2 rounded-md px-2 py-1 text-xs transition-colors',
              value === priority
                ? 'bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                : 'hover:bg-[var(--color-surface-hover)] text-[var(--color-text-muted)]',
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', config.dot)} />
            {config.label}
          </button>
        )
      })}
    </div>
  )
}
