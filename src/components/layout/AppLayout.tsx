import { useState, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { ToastContainer, Button } from '../ui'
import {
  useKeyboardShortcuts,
  useShortcutsModal,
} from '../../core/hooks/keyboard'
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const shortcuts = useShortcutsModal()
  const quickAddRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useKeyboardShortcuts({
    onShowHelp: shortcuts.show,
    quickAddRef,
    searchRef,
  })

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <span className="font-bold">Greater Todo</span>
        </div>
        <main className="flex flex-1 flex-col overflow-hidden">
          <Outlet context={{ quickAddRef, searchRef }} />
        </main>
        <BottomNav />
      </div>

      <ToastContainer />
      <KeyboardShortcutsModal open={shortcuts.open} onClose={shortcuts.hide} />
    </div>
  )
}
