import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { db } from '../db'
import type {
  Task,
  Project,
  CalendarNote,
  AppSettings,
  TaskTemplate,
  CreateTaskInput,
  UpdateTaskInput,
  CreateNoteInput,
  UpdateNoteInput,
  CreateTemplateInput,
  UpdateProjectInput,
  ViewFilter,
  Theme,
  Priority,
  BoardStatus,
} from '../types'
import { formatDateKey, sortTasksByOrder, calculateNextDueDate, computeStreak } from '../utils'

interface Toast {
  id: string
  message: string
  action?: { label: string; onClick: () => void }
}

interface TaskStore {
  tasks: Task[]
  projects: Project[]
  calendarNotes: CalendarNote[]
  templates: TaskTemplate[]
  settings: AppSettings
  isLoaded: boolean
  searchQuery: string
  toasts: Toast[]

  initialize: () => Promise<void>
  setSearchQuery: (query: string) => void

  createTask: (input: CreateTaskInput) => Promise<Task>
  updateTask: (id: string, input: UpdateTaskInput) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleTask: (id: string) => Promise<void>
  completeTaskWithChildren: (id: string) => Promise<void>
  reorderTasks: (orderedIds: string[]) => Promise<void>
  updateBoardStatus: (id: string, status: BoardStatus) => Promise<void>
  toggleFocusPin: (id: string) => Promise<void>

  createProject: (name: string, color: string, icon: string) => Promise<Project>
  updateProject: (id: string, input: UpdateProjectInput) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  getProjectTaskCount: (id: string) => number

  createNote: (input: CreateNoteInput) => Promise<CalendarNote>
  updateNote: (id: string, input: UpdateNoteInput) => Promise<void>
  deleteNote: (id: string) => Promise<void>

  createTemplate: (input: CreateTemplateInput) => Promise<TaskTemplate>
  deleteTemplate: (id: string) => Promise<void>
  applyTemplate: (templateId: string, projectId?: string) => Promise<void>

  setTheme: (theme: Theme) => Promise<void>
  addToast: (message: string, action?: Toast['action']) => void
  removeToast: (id: string) => void

  getFilteredTasks: (filter: ViewFilter, projectId?: string) => Task[]
  getChildTasks: (parentId: string) => Task[]
  getEpicTasks: (epicId: string) => Task[]
  getTasksForDate: (dateKey: string) => Task[]
  getNotesForDate: (dateKey: string) => CalendarNote[]
  getRootTasks: (tasks: Task[]) => Task[]
  getAllTags: () => string[]
  getFocusTasks: () => Task[]
  getBoardTasks: (status: BoardStatus) => Task[]
  getStats: () => {
    total: number
    completed: number
    active: number
    completedToday: number
    completedThisWeek: number
    streak: number
    byPriority: Record<Priority, number>
  }
}

const defaultSettings: AppSettings = { id: 'settings', theme: 'system' }

function getNextOrder(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  return Math.max(...tasks.map((t) => t.order)) + 1
}

function collectDescendantIds(tasks: Task[], rootId: string): string[] {
  const ids: string[] = []
  const queue = [rootId]
  while (queue.length > 0) {
    const current = queue.shift()!
    const children = tasks.filter(
      (t) => t.parentId === current || t.epicId === current,
    )
    for (const child of children) {
      if (!ids.includes(child.id)) {
        ids.push(child.id)
        queue.push(child.id)
      }
    }
  }
  return ids
}

function spawnRecurringTask(task: Task, tasks: Task[]): Task {
  const now = new Date().toISOString()
  return {
    ...task,
    id: nanoid(),
    status: 'active',
    completedAt: undefined,
    dueDate: calculateNextDueDate(task.dueDate, task.recurrence!),
    order: getNextOrder(tasks),
    createdAt: now,
    updatedAt: now,
  }
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  projects: [],
  calendarNotes: [],
  templates: [],
  settings: defaultSettings,
  isLoaded: false,
  searchQuery: '',
  toasts: [],

  initialize: async () => {
    const { seedDatabase, loadAllData } = await import('../db')
    await seedDatabase()
    const data = await loadAllData()
    set({
      tasks: data.tasks.map((t) => ({
        ...t,
        boardStatus: t.boardStatus ?? 'backlog',
        focusPinned: t.focusPinned ?? false,
      })),
      projects: data.projects,
      calendarNotes: data.calendarNotes,
      templates: data.templates ?? [],
      settings: data.settings ?? defaultSettings,
      isLoaded: true,
    })
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  createTask: async (input) => {
    const now = new Date().toISOString()
    const { tasks } = get()
    const task: Task = {
      id: nanoid(),
      title: input.title,
      description: input.description,
      kind: input.kind ?? 'task',
      parentId: input.parentId,
      epicId: input.epicId,
      status: 'active',
      priority: input.priority ?? 'none',
      dueDate: input.dueDate,
      projectId: input.projectId,
      tags: input.tags ?? [],
      order: getNextOrder(tasks),
      boardStatus: input.boardStatus ?? 'backlog',
      recurrence: input.recurrence,
      focusPinned: input.focusPinned ?? false,
      createdAt: now,
      updatedAt: now,
    }
    await db.tasks.add(task)
    set({ tasks: [...tasks, task] })
    return task
  },

  updateTask: async (id, input) => {
    const now = new Date().toISOString()
    const { tasks } = get()
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, ...input, updatedAt: now } : t,
    )
    const task = updated.find((t) => t.id === id)!
    await db.tasks.put(task)
    set({ tasks: updated })
  },

  deleteTask: async (id) => {
    const { tasks, addToast } = get()
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    const descendantIds = collectDescendantIds(tasks, id)
    const toDelete = [id, ...descendantIds]
    const deleted = tasks.filter((t) => toDelete.includes(t.id))
    const remaining = tasks.filter((t) => !toDelete.includes(t.id))

    await db.tasks.bulkDelete(toDelete)
    set({ tasks: remaining })

    addToast('Task deleted', {
      label: 'Undo',
      onClick: async () => {
        await db.tasks.bulkPut(deleted)
        set({ tasks: [...get().tasks, ...deleted] })
      },
    })
  },

  toggleTask: async (id) => {
    const { tasks, updateTask } = get()
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    if (task.status === 'active') {
      await updateTask(id, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        boardStatus: 'done',
      })
      if (task.recurrence) {
        const next = spawnRecurringTask(task, get().tasks)
        await db.tasks.add(next)
        set({ tasks: [...get().tasks, next] })
        get().addToast(`Recurring task rescheduled to ${next.dueDate}`)
      }
    } else {
      await updateTask(id, {
        status: 'active',
        completedAt: undefined,
        boardStatus: task.boardStatus === 'done' ? 'backlog' : task.boardStatus,
      })
    }
  },

  completeTaskWithChildren: async (id) => {
    const { tasks } = get()
    const descendantIds = collectDescendantIds(tasks, id)
    const now = new Date().toISOString()
    const toComplete = [id, ...descendantIds]

    const updated = tasks.map((t) =>
      toComplete.includes(t.id)
        ? {
            ...t,
            status: 'completed' as const,
            completedAt: now,
            updatedAt: now,
            boardStatus: 'done' as const,
          }
        : t,
    )
    await db.tasks.bulkPut(updated.filter((t) => toComplete.includes(t.id)))
    set({ tasks: updated })
  },

  reorderTasks: async (orderedIds) => {
    const now = new Date().toISOString()
    const { tasks } = get()
    const updated = tasks.map((t) => {
      const idx = orderedIds.indexOf(t.id)
      if (idx >= 0) return { ...t, order: idx, updatedAt: now }
      return t
    })
    const toSave = updated.filter((t) => orderedIds.includes(t.id))
    await db.tasks.bulkPut(toSave)
    set({ tasks: updated })
  },

  updateBoardStatus: async (id, status) => {
    const updates: UpdateTaskInput = { boardStatus: status }
    if (status === 'done') {
      updates.status = 'completed'
      updates.completedAt = new Date().toISOString()
    } else {
      const task = get().tasks.find((t) => t.id === id)
      if (task?.status === 'completed') {
        updates.status = 'active'
        updates.completedAt = undefined
      }
    }
    await get().updateTask(id, updates)
  },

  toggleFocusPin: async (id) => {
    const task = get().tasks.find((t) => t.id === id)
    if (!task) return
    await get().updateTask(id, { focusPinned: !task.focusPinned })
  },

  createProject: async (name, color, icon) => {
    const { projects } = get()
    const project: Project = {
      id: nanoid(),
      name,
      color,
      icon,
      order: projects.length,
    }
    await db.projects.add(project)
    set({ projects: [...projects, project] })
    get().addToast(`Project "${name}" created`)
    return project
  },

  updateProject: async (id, input) => {
    const { projects } = get()
    const updated = projects.map((p) => (p.id === id ? { ...p, ...input } : p))
    const project = updated.find((p) => p.id === id)!
    await db.projects.put(project)
    set({ projects: updated })
  },

  deleteProject: async (id) => {
    const { projects, tasks, addToast } = get()
    const project = projects.find((p) => p.id === id)
    if (!project) return
    await db.projects.delete(id)
    const toUpdate = tasks
      .filter((t) => t.projectId === id)
      .map((t) => ({ ...t, projectId: undefined }))
    if (toUpdate.length > 0) await db.tasks.bulkPut(toUpdate)
    const updatedTasks = tasks.map((t) =>
      t.projectId === id ? { ...t, projectId: undefined } : t,
    )
    set({
      projects: projects.filter((p) => p.id !== id),
      tasks: updatedTasks,
    })
    addToast(`Project "${project.name}" deleted`)
  },

  getProjectTaskCount: (id) => {
    return get().tasks.filter(
      (t) => t.projectId === id && t.status === 'active',
    ).length
  },

  createNote: async (input) => {
    const now = new Date().toISOString()
    const note: CalendarNote = {
      id: nanoid(),
      date: input.date,
      content: input.content,
      color: input.color,
      createdAt: now,
      updatedAt: now,
    }
    await db.calendarNotes.add(note)
    set({ calendarNotes: [...get().calendarNotes, note] })
    return note
  },

  updateNote: async (id, input) => {
    const now = new Date().toISOString()
    const { calendarNotes } = get()
    const updated = calendarNotes.map((n) =>
      n.id === id ? { ...n, ...input, updatedAt: now } : n,
    )
    const note = updated.find((n) => n.id === id)!
    await db.calendarNotes.put(note)
    set({ calendarNotes: updated })
  },

  deleteNote: async (id) => {
    const { calendarNotes, addToast } = get()
    const note = calendarNotes.find((n) => n.id === id)
    if (!note) return
    await db.calendarNotes.delete(id)
    set({ calendarNotes: calendarNotes.filter((n) => n.id !== id) })
    addToast('Note deleted', {
      label: 'Undo',
      onClick: async () => {
        await db.calendarNotes.put(note)
        set({ calendarNotes: [...get().calendarNotes, note] })
      },
    })
  },

  createTemplate: async (input) => {
    const template: TaskTemplate = {
      id: nanoid(),
      name: input.name,
      description: input.description,
      items: input.items,
      createdAt: new Date().toISOString(),
    }
    await db.templates.add(template)
    set({ templates: [...get().templates, template] })
    return template
  },

  deleteTemplate: async (id) => {
    await db.templates.delete(id)
    set({ templates: get().templates.filter((t) => t.id !== id) })
  },

  applyTemplate: async (templateId, projectId) => {
    const template = get().templates.find((t) => t.id === templateId)
    if (!template) return
    for (const item of template.items) {
      await get().createTask({
        ...item,
        projectId,
      })
    }
    get().addToast(`Applied template "${template.name}"`)
  },

  setTheme: async (theme) => {
    const settings = { id: 'settings' as const, theme }
    await db.settings.put(settings)
    set({ settings })
  },

  addToast: (message, action) => {
    const id = nanoid()
    set({ toasts: [...get().toasts, { id, message, action }] })
    setTimeout(() => get().removeToast(id), 5000)
  },

  removeToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) })
  },

  getFilteredTasks: (filter, projectId) => {
    const { tasks, searchQuery } = get()
    const today = formatDateKey(new Date())
    let filtered = tasks

    if (projectId) {
      filtered = filtered.filter((t) => t.projectId === projectId)
    }

    switch (filter) {
      case 'inbox':
        filtered = filtered.filter(
          (t) => !t.dueDate && t.status === 'active' && !t.parentId,
        )
        break
      case 'today':
        filtered = filtered.filter(
          (t) =>
            t.status === 'active' &&
            (t.dueDate === today || (t.dueDate && t.dueDate < today)),
        )
        break
      case 'upcoming':
        filtered = filtered.filter(
          (t) => t.status === 'active' && t.dueDate && t.dueDate > today,
        )
        break
      case 'completed':
        filtered = filtered.filter((t) => t.status === 'completed')
        break
      case 'all':
        filtered = filtered.filter((t) => t.status === 'active')
        break
      case 'focus':
        filtered = filtered.filter(
          (t) => t.status === 'active' && (t.focusPinned || t.dueDate === today),
        )
        break
      case 'kanban':
        filtered = filtered.filter((t) => t.status === 'active' && !t.parentId)
        break
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.includes(q)),
      )
    }

    return sortTasksByOrder(filtered)
  },

  getChildTasks: (parentId) => {
    return sortTasksByOrder(
      get().tasks.filter((t) => t.parentId === parentId),
    )
  },

  getEpicTasks: (epicId) => {
    return sortTasksByOrder(
      get().tasks.filter((t) => t.epicId === epicId && !t.parentId),
    )
  },

  getTasksForDate: (dateKey) => {
    return sortTasksByOrder(
      get().tasks.filter((t) => t.dueDate === dateKey && t.status === 'active'),
    )
  },

  getNotesForDate: (dateKey) => {
    return get().calendarNotes.filter((n) => n.date === dateKey)
  },

  getRootTasks: (tasks) => {
    return tasks.filter((t) => !t.parentId)
  },

  getAllTags: () => {
    const tags = new Set<string>()
    get().tasks.forEach((t) => t.tags.forEach((tag) => tags.add(tag)))
    return [...tags].sort()
  },

  getFocusTasks: () => {
    const today = formatDateKey(new Date())
    return sortTasksByOrder(
      get().tasks.filter(
        (t) =>
          t.status === 'active' &&
          (t.focusPinned || t.dueDate === today || (t.dueDate && t.dueDate < today)),
      ),
    ).slice(0, 5)
  },

  getBoardTasks: (status) => {
    return sortTasksByOrder(
      get().tasks.filter(
        (t) => t.boardStatus === status && t.status === 'active' && !t.parentId,
      ),
    )
  },

  getStats: () => {
    const { tasks } = get()
    const today = formatDateKey(new Date())
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const weekAgoKey = formatDateKey(weekAgo)

    const completed = tasks.filter((t) => t.status === 'completed')
    const completedDates = completed
      .map((t) => t.completedAt)
      .filter(Boolean) as string[]

    const byPriority: Record<Priority, number> = {
      urgent: 0,
      high: 0,
      medium: 0,
      low: 0,
      none: 0,
    }
    tasks
      .filter((t) => t.status === 'active')
      .forEach((t) => {
        byPriority[t.priority]++
      })

    return {
      total: tasks.length,
      completed: completed.length,
      active: tasks.filter((t) => t.status === 'active').length,
      completedToday: completed.filter(
        (t) => t.completedAt && t.completedAt.startsWith(today),
      ).length,
      completedThisWeek: completed.filter(
        (t) => t.completedAt && t.completedAt.slice(0, 10) >= weekAgoKey,
      ).length,
      streak: computeStreak(completedDates),
      byPriority,
    }
  },
}))

export function getPriorityWeight(priority: Priority): number {
  const weights: Record<Priority, number> = {
    urgent: 0,
    high: 1,
    medium: 2,
    low: 3,
    none: 4,
  }
  return weights[priority]
}
