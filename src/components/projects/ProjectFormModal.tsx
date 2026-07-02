import { useEffect, useState } from 'react'
import { useTaskStore } from '../../core/store'
import { PROJECT_COLORS, PROJECT_ICONS } from '../../core/constants'
import type { Project } from '../../core/types'
import { cn } from '../../core/utils'
import { getProjectIcon } from '../../core/utils/projectIcons'
import { Button, Input, Modal } from '../ui'

interface ProjectFormModalProps {
  open: boolean
  onClose: () => void
  project?: Project
}

export function ProjectFormModal({ open, onClose, project }: ProjectFormModalProps) {
  const createProject = useTaskStore((s) => s.createProject)
  const updateProject = useTaskStore((s) => s.updateProject)

  const [name, setName] = useState('')
  const [color, setColor] = useState(PROJECT_COLORS[0])
  const [icon, setIcon] = useState(PROJECT_ICONS[0])

  const isEdit = !!project

  useEffect(() => {
    if (open) {
      setName(project?.name ?? '')
      setColor(project?.color ?? PROJECT_COLORS[0])
      setIcon(project?.icon ?? PROJECT_ICONS[0])
    }
  }, [open, project])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    if (isEdit && project) {
      await updateProject(project.id, { name: name.trim(), color, icon })
    } else {
      await createProject(name.trim(), color, icon)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit project' : 'New project'}
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
            Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name"
            autoFocus
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[var(--color-text-muted)]">
            Color
          </label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  'h-8 w-8 rounded-full transition-transform',
                  color === c &&
                    'scale-110 ring-2 ring-offset-2 ring-[var(--color-text-muted)]',
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[var(--color-text-muted)]">
            Icon
          </label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_ICONS.map((iconName) => {
              const Icon = getProjectIcon(iconName)
              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(iconName)}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
                    icon === iconName
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                      : 'border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  )
}
