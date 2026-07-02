import { useState, useRef } from 'react'
import { Plus } from 'lucide-react'
import { useTaskStore } from '../../core/store'
import { parseNaturalLanguage } from '../../core/utils'
import { TagInput } from './TagInput'

interface QuickAddProps {
  parentId?: string
  epicId?: string
  placeholder?: string
  defaultKind?: 'task' | 'epic'
  projectId?: string
  inputRef?: React.RefObject<HTMLInputElement | null>
}

export function QuickAdd({
  parentId,
  epicId,
  placeholder = 'Add a task... (try: Buy milk tomorrow #shopping)',
  defaultKind = 'task',
  projectId,
  inputRef,
}: QuickAddProps) {
  const [title, setTitle] = useState('')
  const localRef = useRef<HTMLInputElement>(null)
  const ref = inputRef ?? localRef
  const createTask = useTaskStore((s) => s.createTask)

  const handleSubmit = async () => {
    if (!title.trim()) return

    const parsed = parseNaturalLanguage(title)
    await createTask({
      title: parsed.title || title.trim(),
      kind: defaultKind,
      parentId,
      epicId,
      projectId,
      tags: parsed.tags,
      priority: parsed.priority,
      dueDate: parsed.dueDate,
      recurrence: parsed.recurrence,
    })
    setTitle('')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        handleSubmit()
      }}
      className="group flex items-center gap-3 px-4 py-3"
    >
      <Plus className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)]" />
      <TagInput
        value={title}
        onChange={setTitle}
        onSubmit={handleSubmit}
        placeholder={placeholder}
        inputRef={ref}
      />
    </form>
  )
}

export function getQuickAddRef() {
  return { current: null as HTMLInputElement | null }
}
