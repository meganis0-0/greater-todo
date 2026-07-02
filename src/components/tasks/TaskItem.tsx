import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  Trash2,
  Pencil,
  Layers,
  Plus,
  Pin,
  Repeat,
  FileText,
  ExternalLink,
} from 'lucide-react'
import { useTaskStore } from '../../core/store'
import { PRIORITY_CONFIG } from '../../core/constants'
import type { Task } from '../../core/types'
import { cn, formatDueDate, isOverdue, formatRecurrence } from '../../core/utils'
import { Checkbox, Badge, Button, Modal, PriorityPicker, DueDatePicker } from '../ui'
import { QuickAdd } from './QuickAdd'

interface TaskItemProps {
  task: Task
  depth?: number
  showDragHandle?: boolean
}

export function TaskItem({ task, depth = 0, showDragHandle }: TaskItemProps) {
  const [expanded, setExpanded] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [showDetails, setShowDetails] = useState(false)
  const [editPriority, setEditPriority] = useState(task.priority)
  const [editDueDate, setEditDueDate] = useState(task.dueDate)
  const [editDescription, setEditDescription] = useState(task.description ?? '')

  const toggleTask = useTaskStore((s) => s.toggleTask)
  const updateTask = useTaskStore((s) => s.updateTask)
  const deleteTask = useTaskStore((s) => s.deleteTask)
  const toggleFocusPin = useTaskStore((s) => s.toggleFocusPin)
  const getChildTasks = useTaskStore((s) => s.getChildTasks)
  const getEpicTasks = useTaskStore((s) => s.getEpicTasks)

  const children =
    task.kind === 'epic'
      ? getEpicTasks(task.id)
      : getChildTasks(task.id)
  const hasChildren = children.length > 0
  const isCompleted = task.status === 'completed'
  const overdue = task.dueDate && isOverdue(task.dueDate) && !isCompleted

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) return
    await updateTask(task.id, {
      title: editTitle.trim(),
      priority: editPriority,
      dueDate: editDueDate,
      description: editDescription.trim() || undefined,
    })
    setEditing(false)
    setShowDetails(false)
  }

  return (
    <div className="animate-fade-in">
      <div
        className={cn(
          'group flex items-start gap-3 rounded-lg px-4 py-3 transition-colors',
          'hover:bg-[var(--color-surface-hover)]',
          depth > 0 && 'ml-6 border-l-2 border-[var(--color-border)]',
          showDragHandle && 'pl-8',
        )}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="mt-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}

        <Checkbox
          checked={isCompleted}
          onChange={() => toggleTask(task.id)}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {task.kind === 'epic' && (
              <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
            )}
            {editing ? (
              <input
                autoFocus
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit()
                  if (e.key === 'Escape') setEditing(false)
                }}
                onBlur={handleSaveEdit}
                className="flex-1 bg-transparent text-sm outline-none"
              />
            ) : (
              <Link
                to={`/task/${task.id}`}
                className={cn(
                  'text-sm hover:text-[var(--color-primary)]',
                  isCompleted && 'text-[var(--color-text-muted)] line-through',
                  task.kind === 'epic' && 'font-semibold',
                )}
                onDoubleClick={(e) => {
                  e.preventDefault()
                  setEditTitle(task.title)
                  setEditing(true)
                }}
              >
                {task.title}
              </Link>
            )}
          </div>

          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-muted)]">
              <FileText className="mr-1 inline h-3 w-3" />
              {task.description.replace(/[#*`[\]]/g, '').slice(0, 120)}
              {task.description.length > 120 ? '…' : ''}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-2">
            {task.priority !== 'none' && (
              <span className="flex items-center gap-1 text-xs">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    PRIORITY_CONFIG[task.priority].dot,
                  )}
                />
                <span className={PRIORITY_CONFIG[task.priority].color}>
                  {PRIORITY_CONFIG[task.priority].label}
                </span>
              </span>
            )}
            {task.dueDate && (
              <span
                className={cn(
                  'text-xs',
                  overdue
                    ? 'text-[var(--color-danger)] font-medium'
                    : 'text-[var(--color-text-muted)]',
                )}
              >
                {formatDueDate(task.dueDate)}
              </span>
            )}
            {task.tags.map((tag) => (
              <Badge key={tag} variant="primary">
                #{tag}
              </Badge>
            ))}
            {task.recurrence && (
              <span className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                <Repeat className="h-3 w-3" />
                {formatRecurrence(task.recurrence)}
              </span>
            )}
            {task.focusPinned && (
              <Badge variant="primary">
                <Pin className="mr-0.5 h-2.5 w-2.5" />
                Focus
              </Badge>
            )}
            {task.kind === 'epic' && hasChildren && (
              <Badge variant="default">
                {children.filter((c) => c.status === 'completed').length}/
                {children.length}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Link
            to={`/task/${task.id}`}
            title="Open details"
            className="inline-flex rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditTitle(task.title)
              setEditPriority(task.priority)
              setEditDueDate(task.dueDate)
              setEditDescription(task.description ?? '')
              setShowDetails(true)
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => toggleFocusPin(task.id)}
            title={task.focusPinned ? 'Unpin from focus' : 'Pin to focus'}
          >
            <Pin className={cn('h-3.5 w-3.5', task.focusPinned && 'text-[var(--color-primary)]')} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => deleteTask(task.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setExpanded(true)}
            title="Add subtask"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div>
          {children.map((child) => (
            <TaskItem key={child.id} task={child} depth={depth + 1} />
          ))}
          {(hasChildren || depth > 0 || task.kind === 'epic') && (
            <QuickAdd
              parentId={task.kind === 'task' ? task.id : undefined}
              epicId={task.kind === 'epic' ? task.id : task.epicId}
              placeholder={
                task.kind === 'epic' ? 'Add task to epic...' : 'Add subtask...'
              }
            />
          )}
        </div>
      )}

      <Modal
        open={showDetails}
        onClose={() => setShowDetails(false)}
        title="Quick edit"
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Title
            </label>
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--color-text-muted)]">
                Description
              </label>
              <Link
                to={`/task/${task.id}`}
                className="text-xs text-[var(--color-primary)] hover:underline"
                onClick={() => setShowDetails(false)}
              >
                Full editor →
              </Link>
            </div>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={4}
              placeholder="Short description (Markdown supported in full editor)"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Priority
            </label>
            <PriorityPicker
              value={editPriority}
              onChange={setEditPriority}
              compact
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Due date
            </label>
            <DueDatePicker value={editDueDate} onChange={setEditDueDate} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowDetails(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
