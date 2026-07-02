import { NavLink } from 'react-router-dom'
import { Inbox, Sun, Target, Columns3, BarChart3 } from 'lucide-react'
import { cn } from '../../core/utils'

const MOBILE_NAV = [
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/today', icon: Sun, label: 'Today' },
  { to: '/focus', icon: Target, label: 'Focus' },
  { to: '/kanban', icon: Columns3, label: 'Kanban' },
  { to: '/stats', icon: BarChart3, label: 'Stats' },
] as const

export function BottomNav() {
  return (
    <nav className="flex shrink-0 items-center justify-around border-t border-[var(--color-border)] bg-[var(--color-sidebar)] px-2 py-2 md:hidden">
      {MOBILE_NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium transition-colors',
              isActive
                ? 'text-[var(--color-primary)]'
                : 'text-[var(--color-text-muted)]',
            )
          }
        >
          <Icon className="h-5 w-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
