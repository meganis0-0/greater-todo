import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../core/hooks'
import type { Theme } from '../../core/types'
import { Button } from '../ui'
import { cn } from '../../core/utils'

const THEMES: { value: Theme; icon: typeof Sun; label: string }[] = [
  { value: 'light', icon: Sun, label: 'Light' },
  { value: 'dark', icon: Moon, label: 'Dark' },
  { value: 'system', icon: Monitor, label: 'System' },
]

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex gap-1 rounded-lg bg-[var(--color-surface-hover)] p-1">
      {THEMES.map(({ value, icon: Icon, label }) => (
        <Button
          key={value}
          variant="ghost"
          size="icon"
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            theme === value && 'bg-[var(--color-surface)] shadow-sm',
          )}
        >
          <Icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  )
}
