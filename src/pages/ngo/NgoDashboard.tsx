import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CircleCheck, HandHeart, Search, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import type { Donation, DonationCategory } from '../../types'
import { claimDonation, completeClaim, fetchAvailableDonations, fetchNgoClaimsRaw } from '../../lib/donationApi'
import { CATEGORIES } from '../../lib/donationMeta'
import { formatDateTime } from '../../lib/format'
import { cn } from '../../lib/cn'
import { PageHeader } from '../../components/ui/PageHeader'
import { DemoBanner } from '../../components/ui/DemoBanner'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/FormControls'
import { EmptyState } from '../../components/ui/EmptyState'
import { DonationCard } from '../../components/donations/DonationCard'
import { DonationDetailModal } from '../../components/donations/DonationDetailModal'

type Tab = 'available' | 'claims'
type SortKey = 'deadline' | 'newest' | 'quantity'

export default function NgoDashboard() {
  const { user } = useAuth()
  const userId = user?.id

  const [tab, setTab] = useState<Tab>('available')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'All' | DonationCategory>('All')
  const [sort, setSort] = useState<SortKey>('deadline')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const [available, setAvailable] = useState<Donation[]>([])
  const [claims, setClaims] = useState<Donation[]>([])
  const [claimsById, setClaimsById] = useState<Map<string, string>>(new Map())
  const [loadingAvailable, setLoadingAvailable] = useState(true)
  const [loadingClaims, setLoadingClaims] = useState(true)
  const [availableError, setAvailableError] = useState<string | null>(null)
  const [claimsError, setClaimsError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [claimingId, setClaimingId] = useState<string | null>(null)
  const [completingId, setCompletingId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    let active = true

    fetchAvailableDonations()
      .then((rows) => {
        if (!active) return
        setAvailable(rows)
        setAvailableError(null)
        setLoadingAvailable(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        setAvailableError(error instanceof Error ? error.message : 'Could not load available donations. Try again.')
        setLoadingAvailable(false)
      })

    fetchNgoClaimsRaw(userId)
      .then((result) => {
        if (!active) return
        setClaims(result.donations)
        setClaimsById(result.byId)
        setClaimsError(null)
        setLoadingClaims(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        setClaimsError(error instanceof Error ? error.message : 'Could not load your claims. Try again.')
        setLoadingClaims(false)
      })

    return () => {
      active = false
    }
  }, [userId, refreshKey])

  const myClaims = useMemo(() => {
    return [...claims].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'claimed' ? -1 : 1
      const aTime = new Date(a.completedAt ?? a.claimedAt ?? a.createdAt).getTime()
      const bTime = new Date(b.completedAt ?? b.claimedAt ?? b.createdAt).getTime()
      return bTime - aTime
    })
  }, [claims])

  const categoryCounts = useMemo(() => {
    const counts = new Map<DonationCategory, number>()
    for (const donation of available) {
      counts.set(donation.category, (counts.get(donation.category) ?? 0) + 1)
    }
    return counts
  }, [available])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = available.filter((donation) => {
      if (category !== 'All' && donation.category !== category) return false
      if (!query) return true
      return [donation.foodName, donation.description, donation.donorOrg, donation.pickupLocation]
        .join(' ')
        .toLowerCase()
        .includes(query)
    })

    return [...list].sort((a, b) => {
      if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      if (sort === 'quantity') return b.quantity - a.quantity
      return new Date(a.pickupDeadline).getTime() - new Date(b.pickupDeadline).getTime()
    })
  }, [available, category, search, sort])

  if (!user) return null

  const selected = available.find((donation) => donation.id === selectedId) ?? claims.find((donation) => donation.id === selectedId) ?? null
  const hasFilters = search.trim().length > 0 || category !== 'All'

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
  }

  const retryAvailable = () => {
    setLoadingAvailable(true)
    setAvailableError(null)
    setRefreshKey((value) => value + 1)
  }

  const retryClaims = () => {
    setLoadingClaims(true)
    setClaimsError(null)
    setRefreshKey((value) => value + 1)
  }

  const handleClaim = async (donation: Donation) => {
    if (claimingId) return
    setClaimingId(donation.id)
    setNotice(null)
    setActionError(null)

    try {
      await claimDonation(donation.id, user.id)
    } catch (error) {
      setClaimingId(null)
      setSelectedId(null)
      setActionError(error instanceof Error ? error.message : 'Could not claim this donation. Refresh the list and try again.')
      // Refresh the listings in case another NGO claimed this donation first.
      setRefreshKey((value) => value + 1)
      return
    }

    setClaimingId(null)
    setSelectedId(null)
    setAvailable((current) => current.filter((item) => item.id !== donation.id))
    setTab('claims')
    setNotice(`You claimed "${donation.foodName}". Open its details in My claims to see the donor contact details.`)

    try {
      const result = await fetchNgoClaimsRaw(user.id)
      setClaims(result.donations)
      setClaimsById(result.byId)
      setClaimsError(null)
    } catch (error) {
      setClaimsError(error instanceof Error ? error.message : 'Could not load your claims. Try again.')
    } finally {
      setLoadingClaims(false)
    }
  }

  const handleComplete = async (donation: Donation) => {
    if (completingId) return
    // completeClaim() is gated on the claim id. Find the claim id for this donation from the
    // claims-by-id map so the database identity check can run against the right claim.
    const claimId = claimsById.get(donation.id)
    if (!claimId) {
      setSelectedId(null)
      setActionError('Could not find this claim. Refresh the list and try again.')
      return
    }
    setCompletingId(claimId)
    setNotice(null)
    setActionError(null)

    try {
      await completeClaim(claimId)
    } catch (error) {
      setCompletingId(null)
      setSelectedId(null)
      setActionError(error instanceof Error ? error.message : 'Could not mark this donation as collected. Refresh the list and try again.')
      return
    }

    setCompletingId(null)
    setSelectedId(null)
    setNotice(`"${donation.foodName}" was marked as collected. Donors can now see it in your completed history.`)

    try {
      const result = await fetchNgoClaimsRaw(user.id)
      setClaims(result.donations)
      setClaimsById(result.byId)
      setClaimsError(null)
    } catch (error) {
      setClaimsError(error instanceof Error ? error.message : 'Could not load your claims. Try again.')
    } finally {
      setLoadingClaims(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-700">
            {user.organization} · NGO workspace
          </p>
        }
        title="Available food"
        description="Surplus food listed by donors. Claim what your team can collect before the pickup deadline."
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

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="flex-1">{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 transition hover:bg-red-900/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <DemoBanner tone="forest">
        <span className="font-semibold">Live workspace.</span> Available food and claims are saved to your account.
        Donor contact details appear only after you claim a donation.
      </DemoBanner>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-fit items-center gap-1 rounded-xl bg-forest-900/[0.05] p-1">
          <button
            type="button"
            onClick={() => setTab('available')}
            className={cn(
              'rounded-lg px-4 py-2 text-[13px] font-medium transition',
              tab === 'available' ? 'bg-white text-forest-950 shadow-sm' : 'text-ink-soft hover:text-forest-900',
            )}
          >
            Available ({available.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('claims')}
            className={cn(
              'rounded-lg px-4 py-2 text-[13px] font-medium transition',
              tab === 'claims' ? 'bg-white text-forest-950 shadow-sm' : 'text-ink-soft hover:text-forest-900',
            )}
          >
            My claims ({myClaims.length})
          </button>
        </div>

        {tab === 'available' && (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search food, donor or location"
                aria-label="Search available donations"
                className="pl-9 sm:w-64"
              />
            </div>
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              aria-label="Sort donations"
              className="sm:w-48"
            >
              <option value="deadline">Deadline: soonest</option>
              <option value="newest">Newest first</option>
              <option value="quantity">Largest quantity</option>
            </Select>
          </div>
        )}
      </div>

      {tab === 'available' && (
        <>
          {loadingAvailable ? (
            <div
              role="status"
              className="rounded-2xl border border-forest-900/[0.07] bg-white px-5 py-10 text-center text-sm text-ink-muted"
            >
              Loading available donations…
            </div>
          ) : availableError ? (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-[13px] leading-relaxed text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>{availableError}</p>
              <Button size="sm" variant="secondary" onClick={retryAvailable}>
                Try again
              </Button>
            </div>
          ) : (
            <>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                <button
                  type="button"
                  onClick={() => setCategory('All')}
                  className={cn(
                    'shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition',
                    category === 'All'
                      ? 'border-forest-900 bg-forest-900 text-white'
                      : 'border-forest-900/12 bg-white text-ink-soft hover:border-forest-900/25 hover:text-forest-900',
                  )}
                >
                  All ({available.length})
                </button>
                {CATEGORIES.map((item) => {
                  const count = categoryCounts.get(item) ?? 0
                  if (count === 0 && category !== item) return null
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      className={cn(
                        'shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition',
                        category === item
                          ? 'border-forest-900 bg-forest-900 text-white'
                          : 'border-forest-900/12 bg-white text-ink-soft hover:border-forest-900/25 hover:text-forest-900',
                      )}
                    >
                      {item} ({count})
                    </button>
                  )
                })}
              </div>

              {filtered.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title={available.length === 0 ? 'No surplus food is listed right now' : 'No donations match your filters'}
                  description={
                    available.length === 0
                      ? 'New donations from donors will appear here as soon as they are published.'
                      : 'Try a different search word or clear the category filter.'
                  }
                  action={
                    hasFilters ? (
                      <Button variant="secondary" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((donation) => (
                    <DonationCard
                      key={donation.id}
                      donation={donation}
                      onOpen={() => setSelectedId(donation.id)}
                      footer={
                        <Button size="sm" className="w-full" onClick={() => setSelectedId(donation.id)}>
                          View details &amp; claim
                        </Button>
                      }
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {tab === 'claims' && (
        <>
          {loadingClaims ? (
            <div
              role="status"
              className="rounded-2xl border border-forest-900/[0.07] bg-white px-5 py-10 text-center text-sm text-ink-muted"
            >
              Loading your claims…
            </div>
          ) : claimsError ? (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-[13px] leading-relaxed text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>{claimsError}</p>
              <Button size="sm" variant="secondary" onClick={retryClaims}>
                Try again
              </Button>
            </div>
          ) : myClaims.length === 0 ? (
            <EmptyState
              icon={HandHeart}
              title="No claims yet"
              description="When you claim a donation, it will appear here with pickup details and donor contact information."
              action={
                <Button variant="secondary" onClick={() => setTab('available')}>
                  Browse available food
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {myClaims.map((donation) => (
                <DonationCard
                  key={donation.id}
                  donation={donation}
                  footer={
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-xs text-ink-muted">
                        {donation.status === 'completed'
                          ? donation.completedAt
                            ? `Collected ${formatDateTime(donation.completedAt)}`
                            : 'Collected'
                          : donation.claimedAt
                            ? `Claimed ${formatDateTime(donation.claimedAt)}`
                            : 'Claimed'}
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
        </>
      )}

      <DonationDetailModal
        donation={selected}
        onClose={() => setSelectedId(null)}
        onClaim={handleClaim}
        onComplete={handleComplete}
        claiming={claimingId === selected?.id}
        completing={completingId !== null}
        currentNgoOrg={user.organization}
      />
    </div>
  )
}
