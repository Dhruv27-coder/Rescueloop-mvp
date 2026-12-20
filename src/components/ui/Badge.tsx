import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type BadgeTone = 'emerald' | 'amber' | 'forest' | 'neutral' | 'lime' | 'red' | 'sky'

const tones: Record<BadgeTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  forest: 'bg-forest-50 text-forest-700 ring-forest-600/15',
  neutral: 'bg-stone-100 text-ink-soft ring-stone-500/10',
  lime: 'bg-lime-soft/70 text-forest-900 ring-lime-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/15',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/15',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
