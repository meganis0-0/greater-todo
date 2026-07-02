import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  StickyNote,
} from 'lucide-react'
import { format, isSameMonth, isToday as dateFnsIsToday } from 'date-fns'
import { Header } from '../components/layout'
import { useTaskStore } from '../core/store'
import { formatDateKey, getCalendarGrid, cn } from '../core/utils'
import { Button, Input } from '../components/ui'
import { NOTE_COLORS } from '../core/constants'
import { TaskItem } from '../components/tasks'

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(
    formatDateKey(new Date()),
  )
  const [noteContent, setNoteContent] = useState('')
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0])

  const getTasksForDate = useTaskStore((s) => s.getTasksForDate)
  const getNotesForDate = useTaskStore((s) => s.getNotesForDate)
  const createNote = useTaskStore((s) => s.createNote)
  const deleteNote = useTaskStore((s) => s.deleteNote)
  const tasks = useTaskStore((s) => s.tasks)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const grid = getCalendarGrid(year, month)
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const prevMonth = () =>
    setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () =>
    setCurrentDate(new Date(year, month + 1, 1))
  const goToday = () => {
    const today = new Date()
    setCurrentDate(today)
    setSelectedDate(formatDateKey(today))
  }

  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : []
  const selectedNotes = selectedDate ? getNotesForDate(selectedDate) : []

  const handleAddNote = async () => {
    if (!selectedDate || !noteContent.trim()) return
    await createNote({
      date: selectedDate,
      content: noteContent.trim(),
      color: noteColor,
    })
    setNoteContent('')
  }

  const getDayIndicators = (date: Date) => {
    const key = formatDateKey(date)
    const dayTasks = tasks.filter(
      (t) => t.dueDate === key && t.status === 'active',
    )
    const dayNotes = getNotesForDate(key)
    return { tasks: dayTasks.length, notes: dayNotes.length }
  }

  return (
    <>
      <Header
        title="Calendar"
        subtitle="Deadlines and notes at a glance"
      />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={goToday}>
                Today
              </Button>
              <Button variant="ghost" size="icon" onClick={prevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-border)]">
            {weekDays.map((day) => (
              <div
                key={day}
                className="bg-[var(--color-surface-hover)] px-2 py-2 text-center text-xs font-semibold text-[var(--color-text-muted)]"
              >
                {day}
              </div>
            ))}
            {grid.map((date, i) => {
              if (!date) {
                return (
                  <div
                    key={`empty-${i}`}
                    className="min-h-[80px] bg-[var(--color-surface)]"
                  />
                )
              }
              const key = formatDateKey(date)
              const isSelected = selectedDate === key
              const isToday = dateFnsIsToday(date)
              const inMonth = isSameMonth(date, currentDate)
              const { tasks: taskCount, notes: noteCount } =
                getDayIndicators(date)

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  className={cn(
                    'min-h-[80px] bg-[var(--color-surface)] p-2 text-left transition-colors hover:bg-[var(--color-surface-hover)]',
                    isSelected && 'ring-2 ring-inset ring-[var(--color-primary)]',
                    !inMonth && 'opacity-40',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-6 w-6 items-center justify-center rounded-full text-sm',
                      isToday &&
                        'bg-[var(--color-primary)] font-bold text-white',
                      !isToday && 'text-[var(--color-text)]',
                    )}
                  >
                    {format(date, 'd')}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {taskCount > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                    )}
                    {noteCount > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" />
                    )}
                    {taskCount > 1 && (
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        +{taskCount - 1}
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {selectedDate && (
          <aside className="w-80 shrink-0 overflow-y-auto border-l border-[var(--color-border)] bg-[var(--color-surface)]">
            <div className="p-5">
              <h3 className="text-lg font-semibold">
                {format(new Date(selectedDate + 'T00:00:00'), 'EEEE, MMM d')}
              </h3>

              <section className="mt-5">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Deadlines ({selectedTasks.length})
                </h4>
                {selectedTasks.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-muted)]">
                    No tasks due this day
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)]">
                    {selectedTasks.map((task) => (
                      <TaskItem key={task.id} task={task} />
                    ))}
                  </div>
                )}
              </section>

              <section className="mt-6">
                <h4 className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <StickyNote className="h-3 w-3" />
                  Notes ({selectedNotes.length})
                </h4>

                <div className="space-y-2">
                  {selectedNotes.map((note) => (
                    <div
                      key={note.id}
                      className="group flex items-start gap-2 rounded-lg border border-[var(--color-border)] p-3"
                      style={{
                        borderLeftColor: note.color ?? NOTE_COLORS[0],
                        borderLeftWidth: 3,
                      }}
                    >
                      <p className="flex-1 text-sm">{note.content}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="opacity-0 group-hover:opacity-100"
                        onClick={() => deleteNote(note.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 space-y-2">
                  <Input
                    placeholder="Add a note..."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {NOTE_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNoteColor(color)}
                          className={cn(
                            'h-5 w-5 rounded-full transition-transform',
                            noteColor === color &&
                              'scale-125 ring-2 ring-offset-1 ring-[var(--color-text-muted)]',
                          )}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <Button size="sm" onClick={handleAddNote}>
                      <Plus className="h-3 w-3" />
                      Add note
                    </Button>
                  </div>
                </div>
              </section>
            </div>
          </aside>
        )}
      </div>
    </>
  )
}
