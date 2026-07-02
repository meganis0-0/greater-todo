import { KEYBOARD_SHORTCUTS } from '../../core/constants'

export function KeyboardShortcutsModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl animate-fade-in">
        <h2 className="mb-4 text-lg font-semibold">Keyboard Shortcuts</h2>
        <dl className="space-y-2">
          {KEYBOARD_SHORTCUTS.map(({ keys, description }) => (
            <div key={keys} className="flex items-center justify-between text-sm">
              <dt className="text-[var(--color-text-muted)]">{description}</dt>
              <dd>
                <kbd className="rounded border border-[var(--color-border)] bg-[var(--color-surface-hover)] px-2 py-0.5 font-mono text-xs">
                  {keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-[var(--color-primary)] py-2 text-sm text-white hover:bg-[var(--color-primary-hover)]"
        >
          Close
        </button>
      </div>
    </div>
  )
}
