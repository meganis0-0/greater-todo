import { useTaskStore } from '../../core/store'
import { cn } from '../../core/utils'
import { getProjectIcon } from '../../core/utils/projectIcons'

interface ProjectPickerProps {
  value?: string
  onChange: (projectId: string | undefined) => void
}

export function ProjectPicker({ value, onChange }: ProjectPickerProps) {
  const projects = useTaskStore((s) => s.projects)

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => onChange(undefined)}
        className={cn(
          'w-full rounded-lg px-3 py-2 text-left text-sm transition-colors',
          !value
            ? 'bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
            : 'hover:bg-[var(--color-surface-hover)] text-[var(--color-text-muted)]',
        )}
      >
        No project
      </button>
      {projects.map((project) => {
        const Icon = getProjectIcon(project.icon)
        return (
          <button
            key={project.id}
            type="button"
            onClick={() => onChange(project.id)}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
              value === project.id
                ? 'bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                : 'hover:bg-[var(--color-surface-hover)]',
            )}
          >
            <span
              className="flex h-5 w-5 items-center justify-center rounded-md"
              style={{ backgroundColor: `${project.color}22`, color: project.color }}
            >
              <Icon className="h-3 w-3" />
            </span>
            {project.name}
          </button>
        )
      })}
    </div>
  )
}
