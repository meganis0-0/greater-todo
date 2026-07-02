import { NavLink } from 'react-router-dom'
import {
  Inbox,
  CalendarDays,
  CheckCircle2,
  ListTodo,
  Sun,
  Clock,
  Layers,
} from 'lucide-react'
import { useTaskStore } from '../../core/store'
import { VIEW_LABELS } from '../../core/constants'
import { cn } from '../../core/utils'
import { ThemeToggle } from './ThemeToggle'

const NAV_ITEMS = [
  { to: '/inbox', filter: 'inbox', icon: Inbox },
  { to: '/today', filter: 'today', icon: Sun },
  { to: '/upcoming', filter: 'upcoming', icon: Clock },
  { to: '/all', filter: 'all', icon: ListTodo },
  { to: '/completed', filter: 'completed', icon: CheckCircle2 },
  { to: '/calendar', filter: null, icon: CalendarDays },
] as const

export function Sidebar() {
  const projects = useTaskStore((s) => s.projects)
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks)

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-sidebar)]">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)]">
          <Layers className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight">Greater Todo</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3">
        <div className="space-y-0.5">
          {NAV_ITEMS.map(({ to, filter, icon: Icon }) => {
            const count =
              filter && filter !== 'completed'
                ? getFilteredTasks(filter).length
                : null
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--color-sidebar-active)] text-[var(--color-primary)]'
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-text)]',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">
                  {filter ? VIEW_LABELS[filter] : 'Calendar'}
                </span>
                {count !== null && count > 0 && (
                  <span className="rounded-full bg-[var(--color-primary-muted)] px-2 py-0.5 text-xs text-[var(--color-primary)]">
                    {count}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>

        {projects.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Projects
            </p>
            <div className="space-y-0.5">
              {projects.map((project) => (
                <NavLink
                  key={project.id}
                  to={`/project/${project.id}`}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-[var(--color-sidebar-active)] text-[var(--color-primary)]'
                        : 'text-[var(--color-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-text)]',
                    )
                  }
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  {project.name}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-[var(--color-border)] p-4">
        <ThemeToggle />
      </div>
    </aside>
  )
}
