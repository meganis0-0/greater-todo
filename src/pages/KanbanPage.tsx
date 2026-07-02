import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Header } from '../components/layout'
import { useTaskStore } from '../core/store'
import { BOARD_COLUMNS, PRIORITY_CONFIG } from '../core/constants'
import type { Task, BoardStatus } from '../core/types'
import { cn } from '../core/utils'
import { Badge } from '../components/ui'

function KanbanCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id, data: { task } })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...listeners}
      {...attributes}
      className={cn(
        'cursor-grab rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm active:cursor-grabbing',
        isDragging && 'opacity-50',
      )}
    >
      <p className="text-sm font-medium">{task.title}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {task.priority !== 'none' && (
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              PRIORITY_CONFIG[task.priority].dot,
            )}
          />
        )}
        {task.tags.map((tag) => (
          <Badge key={tag} variant="primary">
            #{tag}
          </Badge>
        ))}
      </div>
    </div>
  )
}

function KanbanColumn({
  status,
  label,
  tasks,
}: {
  status: BoardStatus
  label: string
  tasks: Task[]
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-hover)]/50',
        isOver && 'ring-2 ring-[var(--color-primary)]',
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]">
          {tasks.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3 min-h-[200px]">
        {tasks.map((task) => (
          <KanbanCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  )
}

export function KanbanPage() {
  const getBoardTasks = useTaskStore((s) => s.getBoardTasks)
  const updateBoardStatus = useTaskStore((s) => s.updateBoardStatus)
  const tasks = useTaskStore((s) => s.tasks)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  )

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over) return
    const newStatus = over.id as BoardStatus
    if (BOARD_COLUMNS.some((c) => c.id === newStatus)) {
      updateBoardStatus(active.id as string, newStatus)
    }
  }

  return (
    <>
      <Header title="Kanban" subtitle="Drag tasks between columns" />
      <div className="flex-1 overflow-x-auto p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4">
            {BOARD_COLUMNS.map(({ id, label }) => (
              <KanbanColumn
                key={id}
                status={id}
                label={label}
                tasks={getBoardTasks(id)}
              />
            ))}
          </div>
          <DragOverlay>
            {activeTask && <KanbanCard task={activeTask} />}
          </DragOverlay>
        </DndContext>
      </div>
    </>
  )
}
