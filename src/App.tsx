import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './components/layout'
import { TasksPage } from './pages/TasksPage'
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

export default function App() {
  const isLoaded = useInitializeApp()

  if (!isLoaded) return <LoadingScreen />

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/inbox" replace />} />
          <Route path="/inbox" element={<TasksPage filter="inbox" />} />
          <Route path="/today" element={<TasksPage filter="today" />} />
          <Route path="/upcoming" element={<TasksPage filter="upcoming" />} />
          <Route path="/all" element={<TasksPage filter="all" />} />
          <Route path="/completed" element={<TasksPage filter="completed" />} />
          <Route path="/project/:projectId" element={<TasksPage filter="all" />} />
          <Route
            path="/calendar"
            element={
              <div className="flex flex-1 items-center justify-center text-[var(--color-text-muted)]">
                Calendar — coming in next release
              </div>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
