import { useParams } from 'react-router-dom'
import { Header } from '../components/layout'
import { TaskListWithAdd } from '../components/tasks'
import { VIEW_LABELS } from '../core/constants'
import type { ViewFilter } from '../core/types'
import { useTaskStore } from '../core/store'

interface TasksPageProps {
  filter: ViewFilter
}

export function TasksPage({ filter }: TasksPageProps) {
  const { projectId } = useParams()
  const projects = useTaskStore((s) => s.projects)
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks)

  const project = projectId
    ? projects.find((p) => p.id === projectId)
    : undefined

  const title = project ? project.name : VIEW_LABELS[filter]
  const tasks = getFilteredTasks(filter, projectId)
  const activeCount = tasks.filter((t) => t.status === 'active').length

  const subtitle =
    filter === 'completed'
      ? `${tasks.length} completed`
      : `${activeCount} task${activeCount !== 1 ? 's' : ''}`

  return (
    <>
      <Header title={title} subtitle={subtitle} />
      <div className="flex-1 overflow-y-auto">
        <TaskListWithAdd
          filter={filter}
          projectId={projectId}
          showEpicAdd={filter === 'all' || filter === 'inbox'}
        />
      </div>
    </>
  )
}
