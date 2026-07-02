import { useTaskStore } from '../../core/store'
import { X } from 'lucide-react'
import { Button } from './Button'

export function ToastContainer() {
  const toasts = useTaskStore((s) => s.toasts)
  const removeToast = useTaskStore((s) => s.removeToast)

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 shadow-lg animate-fade-in"
        >
          <span className="text-sm">{toast.message}</span>
          {toast.action && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                toast.action!.onClick()
                removeToast(toast.id)
              }}
            >
              {toast.action.label}
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => removeToast(toast.id)}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  )
}
