import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { DemoUser, Donation, NewDonationInput } from '../types'
import { createSampleDonations, createSampleDonationsForDonor } from '../data/sampleData'

const DONATIONS_KEY = 'rescueloop_donations_v1'
const HOUR = 60 * 60 * 1000

interface DonationsContextValue {
  donations: Donation[]
  createDonation: (input: NewDonationInput, user: DemoUser) => Donation
  claimDonation: (id: string, ngoOrg: string) => void
  completeDonation: (id: string) => void
  loadSampleDonationsFor: (user: DemoUser) => number
  resetDemoData: () => void
}

const DonationsContext = createContext<DonationsContextValue | null>(null)

/** Keep sample donations usable in the demo: move passed "available" deadlines forward. */
function refreshSampleDeadlines(donations: Donation[]): Donation[] {
  const now = Date.now()
  return donations.map((donation) => {
    if (donation.source !== 'sample' || donation.status !== 'available') return donation
    if (new Date(donation.pickupDeadline).getTime() > now) return donation
    return { ...donation, pickupDeadline: new Date(now + 6 * HOUR).toISOString() }
  })
}

function loadDonations(): Donation[] {
  try {
    const raw = localStorage.getItem(DONATIONS_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return refreshSampleDeadlines(parsed as Donation[])
      }
    }
  } catch {
    // Fall through to fresh sample data.
  }
  return createSampleDonations()
}

function saveDonations(donations: Donation[]): void {
  try {
    localStorage.setItem(DONATIONS_KEY, JSON.stringify(donations))
  } catch {
    // Storage may be full (for example with large images). The app keeps working in memory.
  }
}

export function DonationsProvider({ children }: { children: ReactNode }) {
  const [donations, setDonations] = useState<Donation[]>(() => loadDonations())

  useEffect(() => {
    saveDonations(donations)
  }, [donations])

  const createDonation = useCallback((input: NewDonationInput, user: DemoUser): Donation => {
    const donation: Donation = {
      ...input,
      id: `local-${crypto.randomUUID()}`,
      status: 'available',
      donorOrg: user.organization,
      createdAt: new Date().toISOString(),
      source: 'local',
    }
    setDonations((current) => [donation, ...current])
    return donation
  }, [])

  const claimDonation = useCallback((id: string, ngoOrg: string) => {
    setDonations((current) =>
      current.map((donation) =>
        donation.id === id && donation.status === 'available'
          ? {
              ...donation,
              status: 'claimed',
              claimedBy: ngoOrg,
              claimedAt: new Date().toISOString(),
            }
          : donation,
      ),
    )
  }, [])

  const completeDonation = useCallback((id: string) => {
    setDonations((current) =>
      current.map((donation) =>
        donation.id === id && donation.status === 'claimed'
          ? { ...donation, status: 'completed', completedAt: new Date().toISOString() }
          : donation,
      ),
    )
  }, [])

  const loadSampleDonationsFor = useCallback((user: DemoUser): number => {
    const copies = createSampleDonationsForDonor(user)
    setDonations((current) => [...copies, ...current])
    return copies.length
  }, [])

  const resetDemoData = useCallback(() => {
    setDonations(createSampleDonations())
  }, [])

  const value = useMemo<DonationsContextValue>(
    () => ({ donations, createDonation, claimDonation, completeDonation, loadSampleDonationsFor, resetDemoData }),
    [donations, createDonation, claimDonation, completeDonation, loadSampleDonationsFor, resetDemoData],
  )

  return <DonationsContext.Provider value={value}>{children}</DonationsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDonations(): DonationsContextValue {
  const context = useContext(DonationsContext)
  if (!context) throw new Error('useDonations must be used inside DonationsProvider')
  return context
}
