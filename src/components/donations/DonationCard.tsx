import type { ReactNode } from 'react'
import { ArrowRight, Building, Clock, MapPin } from 'lucide-react'
import type { Donation } from '../../types'
import { CATEGORY_META, STATUS_META } from '../../lib/donationMeta'
import { formatDateTime, timeLeft } from '../../lib/format'
import { cn } from '../../lib/cn'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { DonationVisual } from './DonationVisual'

export function StatusBadge({ status }: { status: Donation['status'] }) {
  const meta = STATUS_META[status]
  return (
    <Badge className={meta.className}>
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}

export function DonationCard({
  donation,
  onOpen,
  footer,
  showDonor = true,
}: {
  donation: Donation
  onOpen?: () => void
  footer?: ReactNode
  showDonor?: boolean
}) {
  const category = CATEGORY_META[donation.category]
  const deadline = timeLeft(donation.pickupDeadline)

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative h-36 w-full overflow-hidden">
        <DonationVisual donation={donation} />
        <div className="absolute left-3 top-3">
          <Badge className="bg-white/90 text-forest-900 shadow-sm ring-forest-900/10 backdrop-blur-sm">
            <category.icon className="h-3.5 w-3.5" aria-hidden="true" />
            {donation.category}
          </Badge>
        </div>
        <div className="absolute right-3 top-3">
          <StatusBadge status={donation.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold leading-snug text-forest-950">{donation.foodName}</h3>
        <p className="mt-1 text-sm font-semibold text-emerald-700">
          {donation.quantity} {donation.unit}
        </p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{donation.description}</p>

        <div className="mt-4 space-y-2 text-[13px] text-ink-soft">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <span className="line-clamp-1">{donation.pickupLocation}</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              {formatDateTime(donation.pickupDeadline)}
            </span>
            <span
              className={cn(
                'text-xs font-medium',
                deadline.overdue ? 'text-red-600' : deadline.urgent ? 'text-amber-600' : 'text-emerald-700',
              )}
            >
              · {deadline.label}
            </span>
          </p>
          {showDonor && (
            <p className="flex items-center gap-2">
              <Building className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <span className="line-clamp-1">{donation.donorOrg}</span>
            </p>
          )}
        </div>

        {(onOpen || footer) && (
          <div className="mt-5 flex items-center gap-2 border-t border-forest-900/[0.06] pt-4">
            {footer ?? (
              <Button size="sm" className="w-full" onClick={onOpen} iconRight={ArrowRight}>
                View details
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
