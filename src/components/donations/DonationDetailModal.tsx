import { Building, CalendarClock, CircleCheck, Clock, Mail, MapPin, Phone, User } from 'lucide-react'
import type { Donation } from '../../types'
import { CATEGORY_META } from '../../lib/donationMeta'
import { formatDateTime, timeAgo, timeLeft } from '../../lib/format'
import { cn } from '../../lib/cn'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { StatusBadge } from './DonationCard'
import { DonationVisual } from './DonationVisual'

export function DonationDetailModal({
  donation,
  onClose,
  onClaim,
  onComplete,
  currentNgoOrg,
  claiming = false,
  completing = false,
}: {
  donation: Donation | null
  onClose: () => void
  onClaim?: (donation: Donation) => void
  onComplete?: (donation: Donation) => void
  currentNgoOrg?: string
  claiming?: boolean
  completing?: boolean
}) {
  if (!donation) return null

  const deadline = timeLeft(donation.pickupDeadline)
  const category = CATEGORY_META[donation.category]
  const claimedByMe = donation.status === 'claimed' && donation.claimedBy === currentNgoOrg

  let footer = null
  if (donation.status === 'available' && onClaim) {
    footer = (
      <Button className="w-full" onClick={() => onClaim(donation)} disabled={claiming}>
        {claiming ? 'Claiming…' : 'Claim this donation'}
      </Button>
    )
  } else if (claimedByMe && onComplete) {
    footer = (
      <Button className="w-full" onClick={() => onComplete(donation)} icon={CircleCheck} disabled={completing}>
        {completing ? 'Marking as collected…' : 'Mark as collected'}
      </Button>
    )
  } else if (donation.status === 'claimed') {
    footer = (
      <p className="text-center text-sm text-ink-soft">
        Claimed by <span className="font-semibold text-forest-950">{donation.claimedBy}</span>
        {donation.claimedAt ? ` · ${timeAgo(donation.claimedAt)}` : ''}
      </p>
    )
  } else if (donation.status === 'completed') {
    footer = (
      <p className="text-center text-sm text-ink-soft">
        Collected by <span className="font-semibold text-forest-950">{donation.claimedBy ?? 'an NGO'}</span>
        {donation.completedAt ? ` · ${formatDateTime(donation.completedAt)}` : ''}
      </p>
    )
  }

  return (
    <Modal open={Boolean(donation)} onClose={onClose} title="Donation details" footer={footer}>
      <div className="space-y-5">
        <div className="relative h-44 w-full overflow-hidden rounded-2xl">
          <DonationVisual donation={donation} />
          <div className="absolute right-3 top-3">
            <StatusBadge status={donation.status} />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', category.soft, category.text)}>
              <category.icon className="h-3.5 w-3.5" aria-hidden="true" />
              {donation.category}
            </span>
            {donation.source === 'sample' && (
              <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-ink-soft">Sample record</span>
            )}
          </div>
          <h3 className="mt-2.5 text-xl font-extrabold text-forest-950">{donation.foodName}</h3>
          <p className="mt-1 text-base font-semibold text-emerald-700">
            {donation.quantity} {donation.unit}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{donation.description}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-forest-900/[0.07] bg-cream/60 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Pickup deadline
            </p>
            <p className="mt-1.5 text-sm font-semibold text-forest-950">{formatDateTime(donation.pickupDeadline)}</p>
            <p
              className={cn(
                'mt-0.5 text-xs font-medium',
                deadline.overdue ? 'text-red-600' : deadline.urgent ? 'text-amber-600' : 'text-emerald-700',
              )}
            >
              {deadline.label}
            </p>
          </div>
          <div className="rounded-xl border border-forest-900/[0.07] bg-cream/60 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Listed
            </p>
            <p className="mt-1.5 text-sm font-semibold text-forest-950">{timeAgo(donation.createdAt)}</p>
            <p className="mt-0.5 text-xs text-ink-muted">by {donation.donorOrg}</p>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-forest-900/[0.07] p-4">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-ink-muted">Pickup location</p>
              <p className="mt-0.5 text-sm font-medium text-forest-950">{donation.pickupLocation}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 border-t border-forest-900/[0.06] pt-3">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-ink-muted">Contact person</p>
              {donation.contactName || donation.contactPhone || donation.contactEmail ? (
                <>
                  <p className="mt-0.5 text-sm font-medium text-forest-950">{donation.contactName}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
                    {donation.contactPhone && (
                      <a
                        href={`tel:${donation.contactPhone}`}
                        className="inline-flex items-center gap-1.5 hover:text-forest-900"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {donation.contactPhone}
                      </a>
                    )}
                    {donation.contactEmail && (
                      <a
                        href={`mailto:${donation.contactEmail}`}
                        className="inline-flex items-center gap-1.5 hover:text-forest-900"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        {donation.contactEmail}
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <p className="mt-0.5 text-sm text-ink-soft">Contact details are hidden until you claim this donation.</p>
              )}
            </div>
          </div>
          <div className="flex items-start gap-3 border-t border-forest-900/[0.06] pt-3">
            <Building className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-ink-muted">Donor</p>
              <p className="mt-0.5 text-sm font-medium text-forest-950">{donation.donorOrg}</p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
