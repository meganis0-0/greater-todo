import { Check } from 'lucide-react'
import { cn } from '../../core/utils'

interface CheckboxProps {
  checked: boolean
  onChange: () => void
  className?: string
}

export function Checkbox({ checked, onChange, className }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all',
        checked
          ? 'border-[var(--color-success)] bg-[var(--color-success)]'
          : 'border-[var(--color-border)] hover:border-[var(--color-primary)]',
        className,
      )}
    >
      {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
    </button>
  )
}
