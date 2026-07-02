import { BarChart3, Flame, CheckCircle2, ListTodo } from 'lucide-react'
import { Header } from '../components/layout'
import { useTaskStore } from '../core/store'
import { PRIORITY_CONFIG, PRIORITIES } from '../core/constants'
import { Button } from '../components/ui'
import { cn } from '../core/utils'

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof ListTodo
  label: string
  value: number | string
  accent?: string
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg',
            accent ?? 'bg-[var(--color-primary-muted)]',
          )}
        >
          <Icon
            className={cn(
              'h-5 w-5',
              accent ? 'text-white' : 'text-[var(--color-primary)]',
            )}
          />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
        </div>
      </div>
    </div>
  )
}

export function StatsPage() {
  const getStats = useTaskStore((s) => s.getStats)
  const templates = useTaskStore((s) => s.templates)
  const applyTemplate = useTaskStore((s) => s.applyTemplate)
  const stats = getStats()

  const maxPriority = Math.max(...Object.values(stats.byPriority), 1)

  return (
    <>
      <Header title="Statistics" subtitle="Your productivity at a glance" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={ListTodo} label="Active tasks" value={stats.active} />
          <StatCard
            icon={CheckCircle2}
            label="Completed today"
            value={stats.completedToday}
          />
          <StatCard
            icon={BarChart3}
            label="Completed this week"
            value={stats.completedThisWeek}
          />
          <StatCard
            icon={Flame}
            label="Day streak"
            value={stats.streak}
            accent="bg-orange-500"
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Active by priority
            </h3>
            <div className="space-y-3">
              {PRIORITIES.filter((p) => p !== 'none').map((priority) => (
                <div key={priority}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className={PRIORITY_CONFIG[priority].color}>
                      {PRIORITY_CONFIG[priority].label}
                    </span>
                    <span className="text-[var(--color-text-muted)]">
                      {stats.byPriority[priority]}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-hover)]">
                    <div
                      className={cn('h-full rounded-full', PRIORITY_CONFIG[priority].dot)}
                      style={{
                        width: `${(stats.byPriority[priority] / maxPriority) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Task templates
            </h3>
            <div className="space-y-3">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--color-border)] p-3"
                >
                  <div>
                    <p className="text-sm font-medium">{template.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {template.items.length} tasks
                      {template.description && ` · ${template.description}`}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => applyTemplate(template.id)}>
                    Apply
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--color-text-muted)]">Completion rate</span>
            <span className="font-semibold">
              {stats.total > 0
                ? Math.round((stats.completed / stats.total) * 100)
                : 0}
              %
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--color-surface-hover)]">
            <div
              className="h-full rounded-full bg-[var(--color-success)]"
              style={{
                width: `${
                  stats.total > 0 ? (stats.completed / stats.total) * 100 : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>
    </>
  )
}
