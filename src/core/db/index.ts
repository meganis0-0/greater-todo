import Dexie, { type EntityTable } from 'dexie'
import type { Task, Project, CalendarNote, AppSettings, TaskTemplate } from '../types'
import { DEFAULT_PROJECTS, DEFAULT_TEMPLATES } from '../constants'
import { nanoid } from 'nanoid'

class GreaterTodoDB extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>
  calendarNotes!: EntityTable<CalendarNote, 'id'>
  settings!: EntityTable<AppSettings, 'id'>
  templates!: EntityTable<TaskTemplate, 'id'>

  constructor() {
    super('GreaterTodoDB')
    this.version(1).stores({
      tasks: 'id, status, dueDate, projectId, parentId, epicId, kind, order',
      projects: 'id, order',
      calendarNotes: 'id, date',
      settings: 'id',
    })
    this.version(2)
      .stores({
        tasks:
          'id, status, dueDate, projectId, parentId, epicId, kind, order, boardStatus, focusPinned',
        projects: 'id, order',
        calendarNotes: 'id, date',
        settings: 'id',
        templates: 'id',
      })
      .upgrade(async (tx) => {
        await tx
          .table('tasks')
          .toCollection()
          .modify((task: Task) => {
            if (task.boardStatus === undefined) task.boardStatus = 'backlog'
            if (task.focusPinned === undefined) task.focusPinned = false
          })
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

  const templateCount = await db.templates.count()
  if (templateCount === 0) {
    await db.templates.bulkAdd(
      DEFAULT_TEMPLATES.map((t) => ({
        id: nanoid(),
        ...t,
        createdAt: new Date().toISOString(),
      })),
    )
  }
}

export async function loadAllData() {
  const [tasks, projects, calendarNotes, settings, templates] =
    await Promise.all([
      db.tasks.orderBy('order').toArray(),
      db.projects.orderBy('order').toArray(),
      db.calendarNotes.toArray(),
      db.settings.get('settings'),
      db.templates.toArray(),
    ])
  return { tasks, projects, calendarNotes, settings, templates }
}
