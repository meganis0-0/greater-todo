import { addDays, addWeeks, addMonths, format } from 'date-fns'
import type { Priority, RecurrenceRule } from '../types'

function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

const PRIORITY_KEYWORDS: Record<string, Priority> = {
  urgent: 'urgent',
  '!urgent': 'urgent',
  p1: 'urgent',
  high: 'high',
  '!high': 'high',
  p2: 'high',
  medium: 'medium',
  med: 'medium',
  p3: 'medium',
  low: 'low',
  p4: 'low',
}

export interface ParsedTaskInput {
  title: string
  tags: string[]
  priority?: Priority
  dueDate?: string
  recurrence?: RecurrenceRule
}

export function parseNaturalLanguage(input: string): ParsedTaskInput {
  let text = input.trim()
  const tags: string[] = []
  let priority: Priority | undefined
  let dueDate: string | undefined
  let recurrence: RecurrenceRule | undefined

  text = text.replace(/#(\w+)/g, (_, tag: string) => {
    tags.push(tag.toLowerCase())
    return ''
  })

  for (const [keyword, p] of Object.entries(PRIORITY_KEYWORDS)) {
    const re = new RegExp(`\\b${keyword}\\b`, 'i')
    if (re.test(text)) {
      priority = p
      text = text.replace(re, '')
    }
  }

  const recurrencePatterns: { re: RegExp; rule: RecurrenceRule }[] = [
    { re: /\bevery day\b|\bdaily\b/i, rule: { frequency: 'daily', interval: 1 } },
    { re: /\bevery week\b|\bweekly\b/i, rule: { frequency: 'weekly', interval: 1 } },
    { re: /\bevery month\b|\bmonthly\b/i, rule: { frequency: 'monthly', interval: 1 } },
  ]
  for (const { re, rule } of recurrencePatterns) {
    if (re.test(text)) {
      recurrence = rule
      text = text.replace(re, '')
    }
  }

  const today = new Date()
  const datePatterns: { re: RegExp; getDate: () => Date }[] = [
    { re: /\btoday\b/i, getDate: () => today },
    { re: /\btomorrow\b/i, getDate: () => addDays(today, 1) },
    { re: /\bnext week\b/i, getDate: () => addWeeks(today, 1) },
    {
      re: /\bnext month\b/i,
      getDate: () => addMonths(today, 1),
    },
    {
      re: /\bmonday\b/i,
      getDate: () => nextWeekday(today, 1),
    },
    {
      re: /\btuesday\b/i,
      getDate: () => nextWeekday(today, 2),
    },
    {
      re: /\bwednesday\b/i,
      getDate: () => nextWeekday(today, 3),
    },
    {
      re: /\bthursday\b/i,
      getDate: () => nextWeekday(today, 4),
    },
    {
      re: /\bfriday\b/i,
      getDate: () => nextWeekday(today, 5),
    },
    {
      re: /\bsaturday\b/i,
      getDate: () => nextWeekday(today, 6),
    },
    {
      re: /\bsunday\b/i,
      getDate: () => nextWeekday(today, 0),
    },
  ]

  for (const { re, getDate } of datePatterns) {
    if (re.test(text)) {
      dueDate = toDateKey(getDate())
      text = text.replace(re, '')
      break
    }
  }

  const isoMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/)
  if (isoMatch) {
    dueDate = isoMatch[1]
    text = text.replace(isoMatch[0], '')
  }

  const title = text.replace(/\s+/g, ' ').trim()

  return { title, tags, priority, dueDate, recurrence }
}

function nextWeekday(from: Date, targetDay: number): Date {
  const date = new Date(from)
  const current = date.getDay()
  let diff = targetDay - current
  if (diff <= 0) diff += 7
  return addDays(date, diff)
}

export function calculateNextDueDate(
  currentDue: string | undefined,
  rule: RecurrenceRule,
): string {
  const base = currentDue ? new Date(currentDue + 'T00:00:00') : new Date()
  let next: Date
  switch (rule.frequency) {
    case 'daily':
      next = addDays(base, rule.interval)
      break
    case 'weekly':
      next = addWeeks(base, rule.interval)
      break
    case 'monthly':
      next = addMonths(base, rule.interval)
      break
  }
  return format(next, 'yyyy-MM-dd')
}

export function formatRecurrence(rule: RecurrenceRule): string {
  const interval = rule.interval > 1 ? `${rule.interval} ` : ''
  switch (rule.frequency) {
    case 'daily':
      return `Every ${interval}day${rule.interval > 1 ? 's' : ''}`
    case 'weekly':
      return `Every ${interval}week${rule.interval > 1 ? 's' : ''}`
    case 'monthly':
      return `Every ${interval}month${rule.interval > 1 ? 's' : ''}`
  }
}
