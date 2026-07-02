import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useTaskStore } from '../../core/store'
import type { Project } from '../../core/types'
import { cn } from '../../core/utils'
import { getProjectIcon } from '../../core/utils/projectIcons'
import { Button } from '../ui'
import { ProjectFormModal } from './ProjectFormModal'

interface ProjectsSectionProps {
  onNavigate?: () => void
}

export function ProjectsSection({ onNavigate }: ProjectsSectionProps) {
  const projects = useTaskStore((s) => s.projects)
  const deleteProject = useTaskStore((s) => s.deleteProject)
  const getProjectTaskCount = useTaskStore((s) => s.getProjectTaskCount)

  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<Project | undefined>()

  const openCreate = () => {
    setEditingProject(undefined)
    setFormOpen(true)
  }

  const openEdit = (e: React.MouseEvent, project: Project) => {
    e.preventDefault()
    e.stopPropagation()
    setEditingProject(project)
    setFormOpen(true)
  }

  const handleDelete = (e: React.MouseEvent, project: Project) => {
    e.preventDefault()
    e.stopPropagation()
    setDeleteConfirm(project)
  }

  const confirmDelete = async () => {
    if (deleteConfirm) {
      await deleteProject(deleteConfirm.id)
      setDeleteConfirm(undefined)
    }
  }

  return (
    <>
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between px-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Projects
          </p>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={openCreate}
            title="New project"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        {projects.length === 0 ? (
          <button
            type="button"
            onClick={openCreate}
            className="mx-3 flex w-[calc(100%-1.5rem)] items-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <Plus className="h-4 w-4" />
            Create project
          </button>
        ) : (
          <div className="space-y-0.5">
            {projects.map((project) => {
              const Icon = getProjectIcon(project.icon)
              const count = getProjectTaskCount(project.id)
              return (
                <div key={project.id} className="group relative">
                  <NavLink
                    to={`/project/${project.id}`}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 pr-16 text-sm transition-colors',
                        isActive
                          ? 'bg-[var(--color-sidebar-active)] text-[var(--color-primary)]'
                          : 'text-[var(--color-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-text)]',
                      )
                    }
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: `${project.color}22`, color: project.color }}
                    >
                      <Icon className="h-3 w-3" />
                    </span>
                    <span className="flex-1 truncate">{project.name}</span>
                    {count > 0 && (
                      <span className="text-xs opacity-60">{count}</span>
                    )}
                  </NavLink>
                  <div className="absolute right-1 top-1/2 flex -translate-y-1/2 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => openEdit(e, project)}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => handleDelete(e, project)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <ProjectFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        project={editingProject}
      />

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDeleteConfirm(undefined)}
          />
          <div className="relative w-full max-w-sm rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xl">
            <h3 className="font-semibold">Delete project?</h3>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              &quot;{deleteConfirm.name}&quot; will be removed. Tasks will stay in your
              inbox without a project.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteConfirm(undefined)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={confirmDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
