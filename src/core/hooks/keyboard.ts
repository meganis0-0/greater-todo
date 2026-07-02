import { useEffect, useCallback, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTaskStore } from '../store'

interface UseKeyboardShortcutsOptions {
  onShowHelp: () => void
  quickAddRef: React.RefObject<HTMLInputElement | null>
  searchRef: React.RefObject<HTMLInputElement | null>
}

const VIEW_ROUTES = [
  '/inbox',
  '/today',
  '/upcoming',
  '/all',
  '/focus',
  '/kanban',
]

export function useKeyboardShortcuts({
  onShowHelp,
  quickAddRef,
  searchRef,
}: UseKeyboardShortcutsOptions) {
  const navigate = useNavigate()
  const location = useLocation()
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable

      if (e.key === '?' && !isInput) {
        e.preventDefault()
        onShowHelp()
        return
      }

      if (e.key === 'Escape') {
        setSearchQuery('')
        target.blur()
        return
      }

      if (isInput) return

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        quickAddRef.current?.focus()
        return
      }

      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }

      const num = parseInt(e.key, 10)
      if (num >= 1 && num <= 6) {
        e.preventDefault()
        navigate(VIEW_ROUTES[num - 1])
      }
    },
    [navigate, onShowHelp, quickAddRef, searchRef, setSearchQuery],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown, location.pathname])
}

export function useShortcutsModal() {
  const [open, setOpen] = useState(false)
  return {
    open,
    show: () => setOpen(true),
    hide: () => setOpen(false),
  }
}
