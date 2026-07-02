import { useEffect } from 'react'
import { useTaskStore } from '../store'
import type { Theme } from '../types'

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }
  return theme
}

export function useTheme() {
  const theme = useTaskStore((s) => s.settings.theme)
  const setTheme = useTaskStore((s) => s.setTheme)

  useEffect(() => {
    const apply = () => {
      document.documentElement.setAttribute(
        'data-theme',
        resolveTheme(theme),
      )
    }
    apply()

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener('change', apply)
      return () => mq.removeEventListener('change', apply)
    }
  }, [theme])

  return { theme, setTheme }
}

export function useInitializeApp() {
  const initialize = useTaskStore((s) => s.initialize)
  const isLoaded = useTaskStore((s) => s.isLoaded)

  useEffect(() => {
    initialize()
  }, [initialize])

  return isLoaded
}

export {
  useKeyboardShortcuts,
  useShortcutsModal,
} from './keyboard'
