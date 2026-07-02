import { useState } from 'react'
import { Bold, Italic, List, ListOrdered, Link, Code, Heading } from 'lucide-react'
import { cn } from '../../core/utils'
import { MarkdownContent } from './MarkdownContent'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: string
}

const TOOLBAR = [
  { icon: Heading, insert: '## ', label: 'Heading' },
  { icon: Bold, insert: '**text**', label: 'Bold' },
  { icon: Italic, insert: '_text_', label: 'Italic' },
  { icon: List, insert: '- ', label: 'Bullet list' },
  { icon: ListOrdered, insert: '1. ', label: 'Numbered list' },
  { icon: Link, insert: '[text](url)', label: 'Link' },
  { icon: Code, insert: '`code`', label: 'Code' },
]

export function MarkdownEditor({
  value,
  onChange,
  placeholder = 'Add a detailed description...\n\nSupports **Markdown**: headings, lists, links, code blocks.',
  minHeight = '320px',
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')

  const insertMarkdown = (snippet: string) => {
    onChange(value + (value.endsWith('\n') || !value ? '' : '\n') + snippet)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface-hover)]/50 px-2">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={cn(
              'px-3 py-2 text-xs font-medium transition-colors',
              tab === 'write'
                ? 'border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
            )}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={cn(
              'px-3 py-2 text-xs font-medium transition-colors',
              tab === 'preview'
                ? 'border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
            )}
          >
            Preview
          </button>
        </div>
        {tab === 'write' && (
          <div className="flex gap-0.5">
            {TOOLBAR.map(({ icon: Icon, insert, label }) => (
              <button
                key={label}
                type="button"
                title={label}
                onClick={() => insertMarkdown(insert)}
                className="rounded p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'write' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ minHeight }}
          className="w-full resize-y bg-[var(--color-surface)] px-4 py-3 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
        />
      ) : (
        <div
          style={{ minHeight }}
          className="overflow-y-auto bg-[var(--color-surface)] px-4 py-3"
        >
          <MarkdownContent content={value} />
        </div>
      )}
    </div>
  )
}
