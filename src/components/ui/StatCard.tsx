import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Card } from './Card'

export type StatTone = 'forest' | 'emerald' | 'lime' | 'amber' | 'sky'

const tones: Record<StatTone, string> = {
  forest: 'bg-forest-50 text-forest-800',
  emerald: 'bg-emerald-50 text-emerald-700',
  lime: 'bg-lime-soft/60 text-forest-800',
  amber: 'bg-amber-50 text-amber-700',
  sky: 'bg-sky-50 text-sky-700',
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = 'forest',
  badge,
}: {
  label: string
  value: string | number
  sub?: string
  icon: LucideIcon
  tone?: StatTone
  badge?: ReactNode
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-ink-muted">{label}</p>
          <p className="mt-2 font-display text-[28px] font-extrabold leading-none tracking-tight text-forest-950">
            {value}
          </p>
          {sub && <p className="mt-2 text-xs leading-snug text-ink-muted">{sub}</p>}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tones[tone])}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      {badge && <div className="mt-3">{badge}</div>}
    </Card>
  )
}
