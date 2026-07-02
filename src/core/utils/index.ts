import { clsx, type ClassValue } from 'clsx'
import {
  format,
  isToday as dateFnsIsToday,
  isTomorrow,
  isPast as dateFnsIsPast,
  parseISO,
  startOfDay,
} from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function isToday(dateKey: string): boolean {
  return dateKey === formatDateKey(new Date())
}

export function isPast(dateKey: string): boolean {
  const today = formatDateKey(new Date())
  return dateKey < today
}

export function isFuture(dateKey: string): boolean {
  const today = formatDateKey(new Date())
  return dateKey > today
}

export function formatDueDate(dateKey: string): string {
  const date = parseDateKey(dateKey)
  if (dateFnsIsToday(date)) return 'Today'
  if (isTomorrow(date)) return 'Tomorrow'
  return format(date, 'MMM d')
}

export function formatDueDateFull(dateKey: string): string {
  return format(parseDateKey(dateKey), 'EEEE, MMM d, yyyy')
}

export function isOverdue(dateKey: string): boolean {
  const date = startOfDay(parseDateKey(dateKey))
  return dateFnsIsPast(date) && !dateFnsIsToday(date)
}

export function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = []
  const date = new Date(year, month, 1)
  while (date.getMonth() === month) {
    days.push(new Date(date))
    date.setDate(date.getDate() + 1)
  }
  return days
}

export function getCalendarGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1)
  const startOffset = (firstDay.getDay() + 6) % 7
  const daysInMonth = getDaysInMonth(year, month)
  const grid: (Date | null)[] = Array(startOffset).fill(null)
  grid.push(...daysInMonth)
  while (grid.length % 7 !== 0) grid.push(null)
  return grid
}

export function parseTagsFromTitle(title: string): {
  cleanTitle: string
  tags: string[]
} {
  const tags: string[] = []
  const cleanTitle = title
    .replace(/#(\w+)/g, (_, tag: string) => {
      tags.push(tag.toLowerCase())
      return ''
    })
    .replace(/\s+/g, ' ')
    .trim()
  return { cleanTitle, tags }
}

export function sortTasksByOrder<T extends { order: number; createdAt: string }>(
  tasks: T[],
): T[] {
  return [...tasks].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt))
}

export function parseISODateSafe(value: string): Date {
  return parseISO(value)
}

export {
  parseNaturalLanguage,
  calculateNextDueDate,
  formatRecurrence,
} from './nlp'
export type { ParsedTaskInput } from './nlp'
export { computeStreak } from './stats'
