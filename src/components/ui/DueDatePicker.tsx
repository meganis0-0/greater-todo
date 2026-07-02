import { formatDateKey } from '../../core/utils'
import { Calendar } from 'lucide-react'
import { cn } from '../../core/utils'

interface DueDatePickerProps {
  value?: string
  onChange: (date: string | undefined) => void
}

const PRESETS = [
  { label: 'Today', getValue: () => formatDateKey(new Date()) },
  {
    label: 'Tomorrow',
    getValue: () => {
      const d = new Date()
      d.setDate(d.getDate() + 1)
      return formatDateKey(d)
    },
  },
  {
    label: 'Next week',
    getValue: () => {
      const d = new Date()
      d.setDate(d.getDate() + 7)
      return formatDateKey(d)
    },
  },
]

export function DueDatePicker({ value, onChange }: DueDatePickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onChange(preset.getValue())}
            className={cn(
              'rounded-md px-2 py-1 text-xs transition-colors',
              value === preset.getValue()
                ? 'bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                : 'hover:bg-[var(--color-surface-hover)] text-[var(--color-text-muted)]',
            )}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="rounded-md px-2 py-1 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)]"
        >
          No date
        </button>
      </div>
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-[var(--color-text-muted)]" />
        <input
          type="date"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs text-[var(--color-text)]"
        />
      </div>
    </div>
  )
}
