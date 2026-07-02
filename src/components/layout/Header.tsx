import { forwardRef } from 'react'
import { Search } from 'lucide-react'
import { useTaskStore } from '../../core/store'
import { Input } from '../ui'

interface HeaderProps {
  title: string
  subtitle?: string
}

export const Header = forwardRef<HTMLInputElement, HeaderProps>(
  function Header({ title, subtitle }, searchRef) {
    const searchQuery = useTaskStore((s) => s.searchQuery)
    const setSearchQuery = useTaskStore((s) => s.setSearchQuery)

    return (
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-4 md:px-6 md:py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold tracking-tight md:text-2xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
                {subtitle}
              </p>
            )}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <Input
              ref={searchRef}
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </header>
    )
  },
)
