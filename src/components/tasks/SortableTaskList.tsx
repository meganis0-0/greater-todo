import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useTaskStore } from '../../core/store'
import type { Task, ViewFilter } from '../../core/types'
import { cn } from '../../core/utils'
import { TaskItem } from './TaskItem'
import { Inbox } from 'lucide-react'

interface SortableTaskListProps {
  filter: ViewFilter
  projectId?: string
}

function SortableTaskRow({ task }: { task: Task }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative',
        isDragging && 'z-10 opacity-90 shadow-lg rounded-lg bg-[var(--color-surface)]',
      )}
    >
      <button
        type="button"
        className="absolute left-1 top-4 cursor-grab text-[var(--color-text-muted)] opacity-0 transition-opacity hover:text-[var(--color-text)] group-hover:opacity-100 active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <TaskItem task={task} showDragHandle />
    </div>
  )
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
  focus: {
    title: 'Nothing in focus',
    description: 'Pin tasks to focus on what matters now.',
  },
  kanban: {
    title: 'No tasks',
    description: 'Add tasks to the board.',
  },
}

export function SortableTaskList({ filter, projectId }: SortableTaskListProps) {
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks)
  const getRootTasks = useTaskStore((s) => s.getRootTasks)
  const reorderTasks = useTaskStore((s) => s.reorderTasks)

  const filtered = getFilteredTasks(filter, projectId)
  const rootTasks = getRootTasks(filtered)
  const empty = EMPTY_MESSAGES[filter] ?? EMPTY_MESSAGES.all

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const ids = rootTasks.map((t) => t.id)
    const oldIndex = ids.indexOf(active.id as string)
    const newIndex = ids.indexOf(over.id as string)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = [...ids]
    const [moved] = reordered.splice(oldIndex, 1)
    reordered.splice(newIndex, 0, moved)
    reorderTasks(reordered)
  }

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
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={rootTasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="divide-y divide-[var(--color-border)]">
          {rootTasks.map((task) => (
            <SortableTaskRow key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
