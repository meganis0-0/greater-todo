import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useTaskStore } from '../../core/store'
import { parseTagsFromTitle } from '../../core/utils'
import { Input } from '../ui'

interface QuickAddProps {
  parentId?: string
  epicId?: string
  placeholder?: string
  defaultKind?: 'task' | 'epic'
  projectId?: string
}

export function QuickAdd({
  parentId,
  epicId,
  placeholder = 'Add a task...',
  defaultKind = 'task',
  projectId,
}: QuickAddProps) {
  const [title, setTitle] = useState('')
  const createTask = useTaskStore((s) => s.createTask)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const { cleanTitle, tags } = parseTagsFromTitle(title)
    await createTask({
      title: cleanTitle || title.trim(),
      kind: defaultKind,
      parentId,
      epicId,
      projectId,
      tags,
    })
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="group flex items-center gap-3 px-4 py-3">
      <Plus className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)]" />
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={placeholder}
        className="border-none bg-transparent px-0 shadow-none focus:ring-0"
      />
    </form>
  )
}
