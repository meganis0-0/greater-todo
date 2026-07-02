import type { Priority } from '../types'

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; dot: string }
> = {
  urgent: {
    label: 'Urgent',
    color: 'text-[var(--color-priority-urgent)]',
    dot: 'bg-[var(--color-priority-urgent)]',
  },
  high: {
    label: 'High',
    color: 'text-[var(--color-priority-high)]',
    dot: 'bg-[var(--color-priority-high)]',
  },
  medium: {
    label: 'Medium',
    color: 'text-[var(--color-priority-medium)]',
    dot: 'bg-[var(--color-priority-medium)]',
  },
  low: {
    label: 'Low',
    color: 'text-[var(--color-priority-low)]',
    dot: 'bg-[var(--color-priority-low)]',
  },
  none: {
    label: 'None',
    color: 'text-[var(--color-text-muted)]',
    dot: 'bg-[var(--color-text-muted)]',
  },
}

export const PRIORITIES: Priority[] = [
  'urgent',
  'high',
  'medium',
  'low',
  'none',
]

export const PROJECT_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
]

export const PROJECT_ICONS = [
  'briefcase',
  'home',
  'shopping-cart',
  'heart',
  'book',
  'code',
  'star',
  'flag',
]

export const VIEW_LABELS: Record<string, string> = {
  inbox: 'Inbox',
  today: 'Today',
  upcoming: 'Upcoming',
  completed: 'Completed',
  all: 'All Tasks',
}

export const NOTE_COLORS = [
  '#6366F1',
  '#22C55E',
  '#F97316',
  '#EC4899',
  '#06B6D4',
  '#EAB308',
]

export const DEFAULT_PROJECTS = [
  { name: 'Work', color: '#6366F1', icon: 'briefcase' },
  { name: 'Home', color: '#22C55E', icon: 'home' },
  { name: 'Shopping', color: '#F97316', icon: 'shopping-cart' },
]
