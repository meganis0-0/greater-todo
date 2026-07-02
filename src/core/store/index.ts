import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { db } from '../db'
import type {
  Task,
  Project,
  CalendarNote,
  AppSettings,
  CreateTaskInput,
  UpdateTaskInput,
  CreateNoteInput,
  UpdateNoteInput,
  ViewFilter,
  Theme,
  Priority,
} from '../types'
import { formatDateKey, sortTasksByOrder } from '../utils'

interface Toast {
  id: string
  message: string
  action?: { label: string; onClick: () => void }
}

interface TaskStore {
  tasks: Task[]
  projects: Project[]
  calendarNotes: CalendarNote[]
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

  createProject: (name: string, color: string, icon: string) => Promise<Project>
  deleteProject: (id: string) => Promise<void>

  createNote: (input: CreateNoteInput) => Promise<CalendarNote>
  updateNote: (id: string, input: UpdateNoteInput) => Promise<void>
  deleteNote: (id: string) => Promise<void>

  setTheme: (theme: Theme) => Promise<void>
  addToast: (message: string, action?: Toast['action']) => void
  removeToast: (id: string) => void

  getFilteredTasks: (filter: ViewFilter, projectId?: string) => Task[]
  getChildTasks: (parentId: string) => Task[]
  getEpicTasks: (epicId: string) => Task[]
  getTasksForDate: (dateKey: string) => Task[]
  getNotesForDate: (dateKey: string) => CalendarNote[]
  getRootTasks: (tasks: Task[]) => Task[]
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

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  projects: [],
  calendarNotes: [],
  settings: defaultSettings,
  isLoaded: false,
  searchQuery: '',
  toasts: [],

  initialize: async () => {
    const { seedDatabase, loadAllData } = await import('../db')
    await seedDatabase()
    const data = await loadAllData()
    set({
      tasks: data.tasks,
      projects: data.projects,
      calendarNotes: data.calendarNotes,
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
      })
    } else {
      await updateTask(id, {
        status: 'active',
        completedAt: undefined,
      })
    }
  },

  completeTaskWithChildren: async (id) => {
    const { tasks, updateTask } = get()
    const descendantIds = collectDescendantIds(tasks, id)
    const now = new Date().toISOString()
    const toComplete = [id, ...descendantIds]

    const updated = tasks.map((t) =>
      toComplete.includes(t.id)
        ? { ...t, status: 'completed' as const, completedAt: now, updatedAt: now }
        : t,
    )
    await db.tasks.bulkPut(updated.filter((t) => toComplete.includes(t.id)))
    set({ tasks: updated })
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
    return project
  },

  deleteProject: async (id) => {
    const { projects, tasks } = get()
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
