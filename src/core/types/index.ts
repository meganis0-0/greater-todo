export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none'

export type TaskKind = 'task' | 'epic'

export type TaskStatus = 'active' | 'completed'

export type ViewFilter = 'inbox' | 'today' | 'upcoming' | 'completed' | 'all'

export type Theme = 'light' | 'dark' | 'system'

export interface Task {
  id: string
  title: string
  description?: string
  kind: TaskKind
  parentId?: string
  epicId?: string
  status: TaskStatus
  priority: Priority
  dueDate?: string
  projectId?: string
  tags: string[]
  order: number
  createdAt: string
  updatedAt: string
  completedAt?: string
}

export interface Project {
  id: string
  name: string
  color: string
  icon: string
  order: number
}

export interface CalendarNote {
  id: string
  date: string
  content: string
  color?: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  id: 'settings'
  theme: Theme
}

export type CreateTaskInput = Pick<Task, 'title'> &
  Partial<
    Pick<
      Task,
      | 'description'
      | 'kind'
      | 'parentId'
      | 'epicId'
      | 'priority'
      | 'dueDate'
      | 'projectId'
      | 'tags'
    >
  >

export type UpdateTaskInput = Partial<
  Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
>

export type CreateNoteInput = Pick<CalendarNote, 'date' | 'content'> &
  Partial<Pick<CalendarNote, 'color'>>

export type UpdateNoteInput = Partial<
  Pick<CalendarNote, 'content' | 'color' | 'date'>
>
