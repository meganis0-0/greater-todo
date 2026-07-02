import type { ViewFilter } from '../../core/types'
import { SortableTaskList } from './SortableTaskList'
import { QuickAdd } from './QuickAdd'

interface TaskListProps {
  filter: ViewFilter
  projectId?: string
}

export function TaskList({ filter, projectId }: TaskListProps) {
  return <SortableTaskList filter={filter} projectId={projectId} />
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
