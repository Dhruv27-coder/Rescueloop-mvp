import type { Donation } from '../../types'
import { CATEGORY_META } from '../../lib/donationMeta'
import { cn } from '../../lib/cn'

/** Shows the donation photo, or a category illustration when no photo exists. */
export function DonationVisual({ donation, className }: { donation: Donation; className?: string }) {
  const meta = CATEGORY_META[donation.category]
  const Icon = meta.icon

  if (donation.image) {
    return (
      <img
        src={donation.image}
        alt={donation.foodName}
        className={cn('h-full w-full object-cover', className)}
      />
    )
  }

  return (
    <div className={cn('bg-dot-grid flex h-full w-full items-center justify-center', meta.soft, className)}>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/85 shadow-sm">
        <Icon className={cn('h-7 w-7', meta.text)} aria-hidden="true" />
      </div>
    </div>
  )
}
