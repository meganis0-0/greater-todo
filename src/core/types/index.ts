export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none'

export type TaskKind = 'task' | 'epic'

export type TaskStatus = 'active' | 'completed'

export type BoardStatus = 'backlog' | 'in_progress' | 'done'

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly'

export interface RecurrenceRule {
  frequency: RecurrenceFrequency
  interval: number
}

export type ViewFilter =
  | 'inbox'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'all'
  | 'focus'
  | 'kanban'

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
  boardStatus: BoardStatus
  recurrence?: RecurrenceRule
  focusPinned: boolean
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

export interface TaskTemplateItem {
  title: string
  priority?: Priority
  tags?: string[]
  kind?: TaskKind
  boardStatus?: BoardStatus
}

export interface TaskTemplate {
  id: string
  name: string
  description?: string
  items: TaskTemplateItem[]
  createdAt: string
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
      | 'boardStatus'
      | 'recurrence'
      | 'focusPinned'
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

export type CreateTemplateInput = Pick<TaskTemplate, 'name' | 'items'> &
  Partial<Pick<TaskTemplate, 'description'>>

export type UpdateProjectInput = Partial<
  Pick<Project, 'name' | 'color' | 'icon' | 'order'>
>
