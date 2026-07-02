import Dexie, { type EntityTable } from 'dexie'
import type { Task, Project, CalendarNote, AppSettings } from '../types'
import { DEFAULT_PROJECTS } from '../constants'
import { nanoid } from 'nanoid'

class GreaterTodoDB extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>
  calendarNotes!: EntityTable<CalendarNote, 'id'>
  settings!: EntityTable<AppSettings, 'id'>

  constructor() {
    super('GreaterTodoDB')
    this.version(1).stores({
      tasks: 'id, status, dueDate, projectId, parentId, epicId, kind, order',
      projects: 'id, order',
      calendarNotes: 'id, date',
      settings: 'id',
    })
  }
}

export const db = new GreaterTodoDB()

export async function seedDatabase(): Promise<void> {
  const projectCount = await db.projects.count()
  if (projectCount === 0) {
    await db.projects.bulkAdd(
      DEFAULT_PROJECTS.map((p, i) => ({
        id: nanoid(),
        ...p,
        order: i,
      })),
    )
  }

  const settings = await db.settings.get('settings')
  if (!settings) {
    await db.settings.put({ id: 'settings', theme: 'system' })
  }
}

export async function loadAllData() {
  const [tasks, projects, calendarNotes, settings] = await Promise.all([
    db.tasks.orderBy('order').toArray(),
    db.projects.orderBy('order').toArray(),
    db.calendarNotes.toArray(),
    db.settings.get('settings'),
  ])
  return { tasks, projects, calendarNotes, settings }
}
