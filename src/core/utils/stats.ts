import { formatDateKey } from './index'

export function computeStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0
  const uniqueDays = [...new Set(completedDates.map((d) => d.slice(0, 10)))].sort()
  const today = formatDateKey(new Date())
  let streak = 0
  let checkDate = new Date(today + 'T00:00:00')

  while (true) {
    const key = formatDateKey(checkDate)
    if (uniqueDays.includes(key)) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else if (streak === 0 && key === today) {
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}
