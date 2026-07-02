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
  focus: 'Focus',
  kanban: 'Kanban',
}

export const NOTE_COLORS = [
  '#6366F1',
  '#22C55E',
  '#F97316',
  '#EC4899',
  '#06B6D4',
  '#EAB308',
]

export const BOARD_COLUMNS = [
  { id: 'backlog' as const, label: 'Backlog' },
  { id: 'in_progress' as const, label: 'In Progress' },
  { id: 'done' as const, label: 'Done' },
]

export const DEFAULT_TEMPLATES = [
  {
    name: 'Morning Routine',
    description: 'Start the day right',
    items: [
      { title: 'Review calendar', priority: 'medium' as const },
      { title: 'Check emails', priority: 'low' as const },
      { title: 'Plan top 3 tasks', priority: 'high' as const },
    ],
  },
  {
    name: 'Trip Preparation',
    description: 'Before traveling',
    items: [
      { title: 'Book tickets', priority: 'urgent' as const, tags: ['travel'] },
      { title: 'Pack luggage', priority: 'high' as const, tags: ['travel'] },
      { title: 'Notify bank', priority: 'medium' as const },
      { title: 'Print documents', priority: 'low' as const },
    ],
  },
]

export const KEYBOARD_SHORTCUTS = [
  { keys: 'N', description: 'Focus task input' },
  { keys: '/', description: 'Focus search' },
  { keys: 'Esc', description: 'Clear focus / close modal' },
  { keys: '?', description: 'Show shortcuts' },
  { keys: '1–6', description: 'Navigate views' },
]

export const DEFAULT_PROJECTS = [
  { name: 'Work', color: '#6366F1', icon: 'briefcase' },
  { name: 'Home', color: '#22C55E', icon: 'home' },
  { name: 'Shopping', color: '#F97316', icon: 'shopping-cart' },
]
