import { useEffect, useRef, useState, useCallback } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { cn } from '../../core/utils'

const PRESETS = [15, 25, 45] as const

export function PomodoroTimer({ compact }: { compact?: boolean }) {
  const [minutes, setMinutes] = useState(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)

  const totalSeconds = minutes * 60
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100

  const tick = useCallback(() => {
    setSecondsLeft((s) => {
      if (s <= 1) {
        setRunning(false)
        return totalSeconds
      }
      return s - 1
    })
  }, [totalSeconds])

  useEffect(() => {
    if (running) {
      intervalRef.current = window.setInterval(tick, 1000)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running, tick])

  const reset = () => {
    setRunning(false)
    setSecondsLeft(minutes * 60)
  }

  const setPreset = (m: number) => {
    setMinutes(m)
    setSecondsLeft(m * 60)
    setRunning(false)
  }

  const displayMin = Math.floor(secondsLeft / 60)
  const displaySec = secondsLeft % 60

  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]',
        compact ? 'p-4' : 'p-6',
      )}
    >
      {!compact && (
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          Pomodoro
        </h3>
      )}
      <div className="relative mx-auto mb-4 flex h-32 w-32 items-center justify-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="4"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="4"
            strokeDasharray={`${progress * 2.827} 282.7`}
            strokeLinecap="round"
          />
        </svg>
        <span className="text-2xl font-bold tabular-nums">
          {displayMin}:{displaySec.toString().padStart(2, '0')}
        </span>
      </div>
      <div className="mb-3 flex justify-center gap-1">
        {PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setPreset(m)}
            className={cn(
              'rounded-md px-2 py-1 text-xs',
              minutes === m
                ? 'bg-[var(--color-primary-muted)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)]',
            )}
          >
            {m}m
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        <Button
          size="icon"
          onClick={() => setRunning(!running)}
          aria-label={running ? 'Pause' : 'Start'}
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <Button variant="secondary" size="icon" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
