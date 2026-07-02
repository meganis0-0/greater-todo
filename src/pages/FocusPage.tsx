import { Target, Pin, PinOff } from 'lucide-react'
import { Header } from '../components/layout'
import { PomodoroTimer } from '../components/focus/PomodoroTimer'
import { useTaskStore } from '../core/store'
import { Checkbox, Button } from '../components/ui'
import { cn, formatDueDate } from '../core/utils'
import { PRIORITY_CONFIG } from '../core/constants'

export function FocusPage() {
  const getFocusTasks = useTaskStore((s) => s.getFocusTasks)
  const toggleTask = useTaskStore((s) => s.toggleTask)
  const toggleFocusPin = useTaskStore((s) => s.toggleFocusPin)
  const focusTasks = getFocusTasks()

  return (
    <>
      <Header
        title="Focus Mode"
        subtitle="One thing at a time — pinned & today's tasks"
      />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          {focusTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-primary-muted)]">
                <Target className="h-8 w-8 text-[var(--color-primary)]" />
              </div>
              <h3 className="text-lg font-semibold">Nothing in focus</h3>
              <p className="mt-1 max-w-sm text-sm text-[var(--color-text-muted)]">
                Pin tasks or add due dates for today to see them here.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-xl space-y-3">
              {focusTasks.map((task, i) => (
                <div
                  key={task.id}
                  className={cn(
                    'flex items-start gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-all',
                    i === 0 && 'ring-2 ring-[var(--color-primary)] shadow-md',
                  )}
                >
                  <Checkbox
                    checked={task.status === 'completed'}
                    onChange={() => toggleTask(task.id)}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'text-base font-medium',
                        i === 0 && 'text-lg',
                      )}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                      {task.priority !== 'none' && (
                        <span className={PRIORITY_CONFIG[task.priority].color}>
                          {PRIORITY_CONFIG[task.priority].label}
                        </span>
                      )}
                      {task.dueDate && <span>{formatDueDate(task.dueDate)}</span>}
                      {task.focusPinned && (
                        <span className="text-[var(--color-primary)]">Pinned</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleFocusPin(task.id)}
                    title={task.focusPinned ? 'Unpin' : 'Pin'}
                  >
                    {task.focusPinned ? (
                      <PinOff className="h-4 w-4" />
                    ) : (
                      <Pin className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
        <aside className="hidden w-72 shrink-0 border-l border-[var(--color-border)] p-6 lg:block">
          <PomodoroTimer />
        </aside>
      </div>
    </>
  )
}
