import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  CircleCheck,
  CirclePlus,
  ClipboardList,
  HandHeart,
  PackageCheck,
  PackageOpen,
  Sparkles,
  X,
} from 'lucide-react'
import type { Donation } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { fetchDonorDonations } from '../../lib/donationApi'
import { CATEGORY_META } from '../../lib/donationMeta'
import { formatDate } from '../../lib/format'
import { cn } from '../../lib/cn'
import { PageHeader } from '../../components/ui/PageHeader'
import { DemoBanner } from '../../components/ui/DemoBanner'
import { StatCard } from '../../components/ui/StatCard'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { DonationCard, StatusBadge } from '../../components/donations/DonationCard'
import { DonationDetailModal } from '../../components/donations/DonationDetailModal'

const TODAY_LABEL = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

export default function DonorDashboard() {
  const { user } = useAuth()
  const location = useLocation()
  const created = (location.state as { created?: string } | null)?.created
  const userId = user?.id

  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [notice, setNotice] = useState<string | null>(
    created ? `"${created}" was published. It is saved to your account.` : null,
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    let active = true

    fetchDonorDonations(userId)
      .then((rows) => {
        if (!active) return
        setDonations(rows)
        setLoadError(null)
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoadError(error instanceof Error ? error.message : 'Could not load your donations. Try again.')
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, refreshKey])

  if (!user) return null

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setRefreshKey((value) => value + 1)
  }

  const mine = donations
  const active = mine
    .filter((donation) => donation.status !== 'completed')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const history = mine
    .filter((donation) => donation.status === 'completed')
    .sort((a, b) => new Date(b.completedAt ?? b.createdAt).getTime() - new Date(a.completedAt ?? a.createdAt).getTime())

  const availableCount = active.filter((donation) => donation.status === 'available').length
  const claimedCount = active.filter((donation) => donation.status === 'claimed').length
  const completedCount = history.length

  const selected = mine.find((donation) => donation.id === selectedId) ?? null

  const firstName = user.name.split(' ')[0]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-700">
            {user.organization} · {TODAY_LABEL}
          </p>
        }
        title={`Welcome back, ${firstName}`}
        description="Here is what is happening with your surplus food listings."
        actions={
          <>
            <ButtonLink to="/donor/assistant" variant="secondary" icon={Sparkles}>
              Assistant
            </ButtonLink>
            <ButtonLink to="/donor/new" icon={CirclePlus}>
              Create donation
            </ButtonLink>
          </>
        }
      />

      {notice && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">
          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="flex-1">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 transition hover:bg-emerald-900/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <DemoBanner tone="forest">
        <span className="font-semibold">Live workspace.</span> Your donations are saved to your RescueLoop account and
        stay here after refresh and on other devices.
      </DemoBanner>

      {loading && (
        <div
          role="status"
          className="rounded-2xl border border-forest-900/[0.07] bg-white px-5 py-10 text-center text-sm text-ink-muted"
        >
          Loading your donations…
        </div>
      )}

      {!loading && loadError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-[13px] leading-relaxed text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{loadError}</p>
          <Button size="sm" variant="secondary" onClick={handleRetry}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !loadError && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Active donations"
              value={active.length}
              sub={`${availableCount} available · ${claimedCount} claimed`}
              icon={ClipboardList}
              tone="amber"
            />
            <StatCard
              label="Claimed by NGOs"
              value={claimedCount}
              sub="Pickup pending"
              icon={HandHeart}
              tone="emerald"
            />
            <StatCard
              label="Completed pickups"
              value={completedCount}
              sub="Collected and marked done"
              icon={PackageCheck}
              tone="forest"
            />
            <StatCard
              label="Total donations"
              value={mine.length}
              sub="Saved to your account"
              icon={CirclePlus}
              tone="lime"
            />
          </div>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-forest-950">Active donations</h2>
              <span className="text-xs text-ink-muted">{active.length} open</span>
            </div>

            {mine.length === 0 ? (
              <EmptyState
                icon={PackageOpen}
                title="No donations yet"
                description="Create your first donation. It will stay saved to your account and appear here after refresh."
                action={
                  <ButtonLink to="/donor/new" icon={CirclePlus}>
                    Create donation
                  </ButtonLink>
                }
              />
            ) : active.length === 0 ? (
              <EmptyState
                icon={CircleCheck}
                title="All caught up"
                description="You have no active donations right now. Create a new donation to keep the loop going."
                action={
                  <ButtonLink to="/donor/new" icon={CirclePlus}>
                    Create donation
                  </ButtonLink>
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {active.map((donation) => (
                  <DonationCard
                    key={donation.id}
                    donation={donation}
                    showDonor={false}
                    footer={
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="truncate text-xs text-ink-muted">
                          {donation.status === 'claimed'
                            ? donation.claimedBy
                              ? `Claimed by ${donation.claimedBy}`
                              : 'Claimed by an NGO'
                            : 'Waiting for an NGO to claim'}
                        </span>
                        <Button size="sm" variant="secondary" onClick={() => setSelectedId(donation.id)}>
                          Details
                        </Button>
                      </div>
                    }
                  />
                ))}
              </div>
            )}
          </section>

          <section>
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-forest-900/[0.06] px-5 py-4">
                <h2 className="text-base font-bold text-forest-950">Donation history</h2>
                <span className="text-xs text-ink-muted">{history.length} completed</span>
              </div>

              {history.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-ink-muted">
                  Completed pickups will appear here after an NGO collects a donation.
                </p>
              ) : (
                <ul className="divide-y divide-forest-900/[0.05]">
                  {history.map((donation) => {
                    const meta = CATEGORY_META[donation.category]
                    const Icon = meta.icon
                    return (
                      <li
                        key={donation.id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                              meta.soft,
                              meta.text,
                            )}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-forest-950">{donation.foodName}</p>
                            <p className="mt-0.5 truncate text-xs text-ink-muted">
                              {donation.quantity} {donation.unit} · {donation.claimedBy ?? 'NGO'} ·{' '}
                              {donation.completedAt ? formatDate(donation.completedAt) : '—'}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <StatusBadge status={donation.status} />
                          <Button size="sm" variant="ghost" onClick={() => setSelectedId(donation.id)}>
                            Details
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          </section>
        </>
      )}

      <DonationDetailModal donation={selected} onClose={() => setSelectedId(null)} />
    </div>
  )
}
