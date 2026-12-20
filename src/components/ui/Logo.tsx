import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-9 w-9 shrink-0', className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#143d2b" />
      <path
        d="M9.5 17.2c0-4.2 3-7.2 7.2-7.2 2.5 0 4.4 1 5.7 2.7"
        fill="none"
        stroke="#c2ee6b"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M22.6 9.6v4h-4"
        fill="none"
        stroke="#c2ee6b"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 14.8c0 4.2-3 7.2-7.2 7.2-2.5 0-4.4-1-5.7-2.7"
        fill="none"
        stroke="#c2ee6b"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9.4 22.4v-4h4"
        fill="none"
        stroke="#c2ee6b"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({
  to = '/',
  variant = 'dark',
  className,
  compact = false,
}: {
  to?: string
  variant?: 'dark' | 'light'
  className?: string
  compact?: boolean
}) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)} aria-label="RescueLoop home">
      <LogoMark />
      {!compact && (
        <span
          className={cn(
            'font-display text-[19px] font-extrabold tracking-tight',
            variant === 'light' ? 'text-white' : 'text-forest-950',
          )}
        >
          Rescue
          <span className={variant === 'light' ? 'text-lime-bright' : 'text-emerald-600'}>Loop</span>
        </span>
      )}
    </Link>
  )
}
