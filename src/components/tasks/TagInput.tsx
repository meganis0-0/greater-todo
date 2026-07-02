import { useState, useRef, useEffect } from 'react'
import { useTaskStore } from '../../core/store'
import { cn } from '../../core/utils'

interface TagInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  placeholder?: string
  className?: string
  inputRef?: React.RefObject<HTMLInputElement | null>
}

export function TagInput({
  value,
  onChange,
  onSubmit,
  placeholder,
  className,
  inputRef,
}: TagInputProps) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const localRef = useRef<HTMLInputElement>(null)
  const ref = inputRef ?? localRef
  const getAllTags = useTaskStore((s) => s.getAllTags)
  const allTags = getAllTags()

  const hashIndex = value.lastIndexOf('#')
  const tagQuery =
    hashIndex >= 0 ? value.slice(hashIndex + 1).toLowerCase() : ''
  const suggestions =
    hashIndex >= 0 && tagQuery.length >= 0
      ? allTags.filter(
          (t) => t.startsWith(tagQuery) && t !== tagQuery,
        )
      : []

  useEffect(() => {
    setSelectedIndex(0)
  }, [tagQuery])

  const applySuggestion = (tag: string) => {
    const before = value.slice(0, hashIndex)
    onChange(`${before}#${tag} `)
    setShowSuggestions(false)
    ref.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => (i + 1) % suggestions.length)
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => (i - 1 + suggestions.length) % suggestions.length)
        return
      }
      if (e.key === 'Tab' || (e.key === 'Enter' && suggestions.length > 0)) {
        e.preventDefault()
        applySuggestion(suggestions[selectedIndex])
        return
      }
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      onSubmit()
    }
    if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  return (
    <div className="relative flex-1">
      <input
        ref={ref}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setShowSuggestions(e.target.value.includes('#'))
        }}
        onFocus={() => setShowSuggestions(value.includes('#'))}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          'w-full bg-transparent text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] outline-none',
          className,
        )}
      />
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
          {suggestions.map((tag, i) => (
            <li key={tag}>
              <button
                type="button"
                className={cn(
                  'w-full px-3 py-2 text-left text-sm',
                  i === selectedIndex
                    ? 'bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                    : 'hover:bg-[var(--color-surface-hover)]',
                )}
                onMouseDown={(e) => {
                  e.preventDefault()
                  applySuggestion(tag)
                }}
              >
                #{tag}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
