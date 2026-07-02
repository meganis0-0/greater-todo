import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Trash2,
  Layers,
  Calendar,
  Tag,
  Clock,
} from 'lucide-react'
import { useTaskStore } from '../core/store'
import { cn, formatDueDate, formatDueDateFull } from '../core/utils'
import { getProjectIcon } from '../core/utils/projectIcons'
import {
  Button,
  Checkbox,
  Badge,
  PriorityPicker,
  DueDatePicker,
  MarkdownEditor,
} from '../components/ui'
import { ProjectPicker } from '../components/projects'
import { TaskItem } from '../components/tasks'

export function TaskDetailPage() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const tasks = useTaskStore((s) => s.tasks)
  const projects = useTaskStore((s) => s.projects)
  const updateTask = useTaskStore((s) => s.updateTask)
  const deleteTask = useTaskStore((s) => s.deleteTask)
  const toggleTask = useTaskStore((s) => s.toggleTask)
  const getChildTasks = useTaskStore((s) => s.getChildTasks)
  const getEpicTasks = useTaskStore((s) => s.getEpicTasks)

  const task = tasks.find((t) => t.id === taskId)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState(task?.priority ?? 'none')
  const [dueDate, setDueDate] = useState(task?.dueDate)
  const [projectId, setProjectId] = useState(task?.projectId)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description ?? '')
      setPriority(task.priority)
      setDueDate(task.dueDate)
      setProjectId(task.projectId)
      setDirty(false)
    }
  }, [task])

  const save = useCallback(async () => {
    if (!task || !title.trim()) return
    setSaving(true)
    await updateTask(task.id, {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate,
      projectId,
    })
    setDirty(false)
    setSaving(false)
  }, [task, title, description, priority, dueDate, projectId, updateTask])

  useEffect(() => {
    if (!dirty || !task) return
    const timer = setTimeout(save, 800)
    return () => clearTimeout(timer)
  }, [dirty, save, task])

  if (!task) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <p className="text-[var(--color-text-muted)]">Task not found</p>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    )
  }

  const project = projectId ? projects.find((p) => p.id === projectId) : undefined
  const epic = task.epicId ? tasks.find((t) => t.id === task.epicId) : undefined
  const parent = task.parentId ? tasks.find((t) => t.id === task.parentId) : undefined
  const children =
    task.kind === 'epic' ? getEpicTasks(task.id) : getChildTasks(task.id)
  const ProjectIcon = project ? getProjectIcon(project.icon) : null

  const markDirty = () => setDirty(true)

  const handleDelete = async () => {
    await deleteTask(task.id)
    navigate(-1)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 md:px-6">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex min-w-0 flex-1 items-center gap-2 text-sm text-[var(--color-text-muted)]">
          {project && (
            <>
              <Link
                to={`/project/${project.id}`}
                className="truncate hover:text-[var(--color-primary)]"
              >
                {project.name}
              </Link>
              <span>/</span>
            </>
          )}
          {epic && (
            <>
              <Link
                to={`/task/${epic.id}`}
                className="truncate hover:text-[var(--color-primary)]"
              >
                {epic.title}
              </Link>
              <span>/</span>
            </>
          )}
          {parent && (
            <>
              <Link
                to={`/task/${parent.id}`}
                className="truncate hover:text-[var(--color-primary)]"
              >
                {parent.title}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="truncate font-mono text-xs opacity-60">
            {task.id.slice(0, 8)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <span className="text-xs text-[var(--color-text-muted)]">
              {saving ? 'Saving...' : 'Unsaved'}
            </span>
          )}
          <Button variant="secondary" size="sm" onClick={save} disabled={!dirty}>
            Save
          </Button>
          <Button variant="ghost" size="icon" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 flex items-start gap-3">
              <Checkbox
                checked={task.status === 'completed'}
                onChange={() => toggleTask(task.id)}
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  {task.kind === 'epic' && (
                    <Layers className="h-4 w-4 text-[var(--color-primary)]" />
                  )}
                  <Badge variant={task.kind === 'epic' ? 'primary' : 'default'}>
                    {task.kind === 'epic' ? 'Epic' : 'Task'}
                  </Badge>
                </div>
                <input
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    markDirty()
                  }}
                  className={cn(
                    'w-full bg-transparent text-2xl font-bold outline-none md:text-3xl',
                    task.status === 'completed' &&
                      'text-[var(--color-text-muted)] line-through',
                  )}
                />
              </div>
            </div>

            <section className="mb-8">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Description
              </h2>
              <MarkdownEditor
                value={description}
                onChange={(v) => {
                  setDescription(v)
                  markDirty()
                }}
                minHeight="400px"
              />
            </section>

            {children.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {task.kind === 'epic' ? 'Epic tasks' : 'Subtasks'} ({children.length})
                </h2>
                <div className="rounded-xl border border-[var(--color-border)]">
                  {children.map((child) => (
                    <TaskItem key={child.id} task={child} depth={0} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-[var(--color-border)] bg-[var(--color-surface)] p-5 lg:block">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Details
          </h3>

          <div className="space-y-5">
            <div>
              <label className="mb-2 flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                Status
              </label>
              <Badge variant={task.status === 'completed' ? 'success' : 'default'}>
                {task.status === 'completed' ? 'Done' : 'To Do'}
              </Badge>
            </div>

            <div>
              <label className="mb-2 block text-xs text-[var(--color-text-muted)]">
                Priority
              </label>
              <PriorityPicker
                value={priority}
                onChange={(p) => {
                  setPriority(p)
                  markDirty()
                }}
                compact
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                <Calendar className="h-3 w-3" />
                Due date
              </label>
              <DueDatePicker
                value={dueDate}
                onChange={(d) => {
                  setDueDate(d)
                  markDirty()
                }}
              />
              {dueDate && (
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {formatDueDateFull(dueDate)}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs text-[var(--color-text-muted)]">
                Project
              </label>
              <ProjectPicker
                value={projectId}
                onChange={(id) => {
                  setProjectId(id)
                  markDirty()
                }}
              />
            </div>

            {task.tags.length > 0 && (
              <div>
                <label className="mb-2 flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                  <Tag className="h-3 w-3" />
                  Tags
                </label>
                <div className="flex flex-wrap gap-1">
                  {task.tags.map((tag) => (
                    <Badge key={tag} variant="primary">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-muted)]">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Created {new Date(task.createdAt).toLocaleDateString()}
              </div>
              <div className="mt-1">
                Updated {new Date(task.updatedAt).toLocaleDateString()}
              </div>
              {task.dueDate && (
                <div className="mt-1">Due {formatDueDate(task.dueDate)}</div>
              )}
            </div>

            {project && ProjectIcon && (
              <div
                className="flex items-center gap-2 rounded-lg p-3"
                style={{ backgroundColor: `${project.color}15` }}
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${project.color}33`, color: project.color }}
                >
                  <ProjectIcon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium">{project.name}</span>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
