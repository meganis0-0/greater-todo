import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './components/layout'
import { useInitializeApp } from './core/hooks'

function LoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center bg-[var(--color-bg)]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent" />
        <p className="text-sm text-[var(--color-text-muted)]">Loading...</p>
      </div>
    </div>
  )
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <p className="text-[var(--color-text-muted)]">{title}</p>
    </div>
  )
}

export default function App() {
  const isLoaded = useInitializeApp()

  if (!isLoaded) return <LoadingScreen />

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/inbox" replace />} />
          <Route path="/inbox" element={<PlaceholderPage title="Inbox" />} />
          <Route path="/today" element={<PlaceholderPage title="Today" />} />
          <Route path="/upcoming" element={<PlaceholderPage title="Upcoming" />} />
          <Route path="/all" element={<PlaceholderPage title="All Tasks" />} />
          <Route path="/completed" element={<PlaceholderPage title="Completed" />} />
          <Route path="/calendar" element={<PlaceholderPage title="Calendar" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
