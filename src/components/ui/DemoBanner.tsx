import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '../../lib/cn'

export function DemoBanner({
  children,
  className,
  tone = 'amber',
}: {
  children: ReactNode
  className?: string
  tone?: 'amber' | 'forest'
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border px-4 py-3 text-[13px] leading-relaxed',
        tone === 'amber'
          ? 'border-amber-200/70 bg-amber-50/70 text-amber-900'
          : 'border-forest-900/10 bg-forest-50 text-forest-900',
        className,
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
