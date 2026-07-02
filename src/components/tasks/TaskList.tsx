import { useTaskStore } from '../../core/store'
import type { ViewFilter } from '../../core/types'
import { TaskItem } from './TaskItem'
import { QuickAdd } from './QuickAdd'
import { Inbox } from 'lucide-react'

interface TaskListProps {
  filter: ViewFilter
  projectId?: string
}

const EMPTY_MESSAGES: Record<ViewFilter, { title: string; description: string }> = {
  inbox: {
    title: 'Inbox is empty',
    description: 'Add tasks without a due date — they will appear here.',
  },
  today: {
    title: 'Nothing for today',
    description: 'Enjoy your free day or add a task due today.',
  },
  upcoming: {
    title: 'No upcoming tasks',
    description: 'Schedule tasks with future due dates.',
  },
  completed: {
    title: 'No completed tasks yet',
    description: 'Complete tasks to see them here.',
  },
  all: {
    title: 'No tasks yet',
    description: 'Create your first task to get started.',
  },
}

export function TaskList({ filter, projectId }: TaskListProps) {
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks)
  const getRootTasks = useTaskStore((s) => s.getRootTasks)

  const filtered = getFilteredTasks(filter, projectId)
  const rootTasks = getRootTasks(filtered)
  const empty = EMPTY_MESSAGES[filter]

  if (rootTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-primary-muted)]">
          <Inbox className="h-8 w-8 text-[var(--color-primary)]" />
        </div>
        <h3 className="text-lg font-semibold">{empty.title}</h3>
        <p className="mt-1 max-w-sm text-sm text-[var(--color-text-muted)]">
          {empty.description}
        </p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-[var(--color-border)]">
      {rootTasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </div>
  )
}

export function TaskListWithAdd({
  filter,
  projectId,
  showEpicAdd,
}: TaskListProps & { showEpicAdd?: boolean }) {
  return (
    <div>
      <div className="border-b border-[var(--color-border)]">
        <QuickAdd projectId={projectId} />
      </div>
      {showEpicAdd && (
        <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-hover)]/50">
          <QuickAdd
            projectId={projectId}
            defaultKind="epic"
            placeholder="Add an epic..."
          />
        </div>
      )}
      <TaskList filter={filter} projectId={projectId} />
    </div>
  )
}
