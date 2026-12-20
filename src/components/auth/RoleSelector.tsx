import { HeartHandshake, ShieldCheck, Store } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '../../types'
import { ROLES, ROLE_META } from '../../lib/roles'
import { cn } from '../../lib/cn'

const ROLE_ICONS: Record<Role, LucideIcon> = {
  donor: Store,
  ngo: HeartHandshake,
  admin: ShieldCheck,
}

export function RoleSelector({
  value,
  onChange,
  roles = ROLES,
}: {
  value: Role
  onChange: (role: Role) => void
  roles?: Role[]
}) {
  return (
    <div
      className={cn('grid gap-2.5', roles.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}
      role="radiogroup"
      aria-label="Select your role"
    >
      {roles.map((role) => {
        const Icon = ROLE_ICONS[role]
        const selected = value === role
        return (
          <button
            key={role}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(role)}
            className={cn(
              'rounded-xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60',
              selected
                ? 'border-forest-900 bg-forest-50/70 ring-2 ring-forest-900/10'
                : 'border-forest-900/10 bg-white hover:border-forest-900/25 hover:bg-forest-50/40',
            )}
          >
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg',
                  selected ? 'bg-forest-900 text-lime-bright' : 'bg-forest-50 text-forest-700',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span
                className={cn(
                  'flex h-4 w-4 items-center justify-center rounded-full border',
                  selected ? 'border-forest-900 bg-forest-900' : 'border-forest-900/20 bg-white',
                )}
              >
                {selected && <span className="h-1.5 w-1.5 rounded-full bg-lime-bright" />}
              </span>
            </div>
            <p className="mt-2.5 text-[13px] font-semibold text-forest-950">{ROLE_META[role].label}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">{ROLE_META[role].description}</p>
          </button>
        )
      })}
    </div>
  )
}
