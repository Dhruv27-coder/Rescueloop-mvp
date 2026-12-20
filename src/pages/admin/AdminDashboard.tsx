import { useMemo, useState } from 'react'
import {
  CircleCheck,
  CirclePlus,
  ClipboardList,
  HandHeart,
  RotateCcw,
  Users,
  X,
} from 'lucide-react'
import type { ActivityItem } from '../../types'
import { useDonations } from '../../context/DonationsContext'
import { createSampleUsers } from '../../data/sampleData'
import { readStoredUsers } from '../../lib/userStore'
import { timeAgo } from '../../lib/format'
import { cn } from '../../lib/cn'
import { PageHeader } from '../../components/ui/PageHeader'
import { DemoBanner } from '../../components/ui/DemoBanner'
import { StatCard } from '../../components/ui/StatCard'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'

const ACTIVITY_STYLES: Record<ActivityItem['type'], { icon: typeof CirclePlus; className: string }> = {
  created: { icon: CirclePlus, className: 'bg-emerald-50 text-emerald-700' },
  claimed: { icon: HandHeart, className: 'bg-amber-50 text-amber-700' },
  completed: { icon: CircleCheck, className: 'bg-forest-50 text-forest-700' },
}

export default function AdminDashboard() {
  const { donations, resetDemoData } = useDonations()
  const [notice, setNotice] = useState<string | null>(null)

  const sampleUsers = useMemo(() => createSampleUsers(), [])
  const localUsers = useMemo(() => readStoredUsers(), [])

  const totalUsers = useMemo(() => {
    const emails = new Set<string>()
    for (const user of sampleUsers) emails.add(user.email.toLowerCase())
    for (const user of localUsers) emails.add(user.email.toLowerCase())
    return emails.size
  }, [sampleUsers, localUsers])

  const localOnlyUsers = localUsers.filter(
    (user) => !sampleUsers.some((sample) => sample.email.toLowerCase() === user.email.toLowerCase()),
  ).length

  const totalDonations = donations.length
  const availableCount = donations.filter((donation) => donation.status === 'available').length
  const claimedCount = donations.filter((donation) => donation.status === 'claimed').length
  const pendingCount = availableCount + claimedCount
  const completedCount = donations.filter((donation) => donation.status === 'completed').length
  const sampleCount = donations.filter((donation) => donation.source === 'sample').length
  const localCount = totalDonations - sampleCount
  const completionRate = totalDonations > 0 ? Math.round((completedCount / totalDonations) * 100) : 0

  const activities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = []
    for (const donation of donations) {
      items.push({
        id: `${donation.id}-created`,
        type: 'created',
        title: `${donation.donorOrg} listed ${donation.foodName}`,
        detail: `${donation.quantity} ${donation.unit} · ${donation.category}`,
        timestamp: donation.createdAt,
        source: donation.source,
      })
      if (donation.claimedBy && donation.claimedAt) {
        items.push({
          id: `${donation.id}-claimed`,
          type: 'claimed',
          title: `${donation.claimedBy} claimed ${donation.foodName}`,
          detail: `Pickup from ${donation.donorOrg}`,
          timestamp: donation.claimedAt,
          source: donation.source,
        })
      }
      if (donation.completedAt) {
        items.push({
          id: `${donation.id}-completed`,
          type: 'completed',
          title: `${donation.claimedBy ?? 'An NGO'} collected ${donation.foodName}`,
          detail: `${donation.quantity} ${donation.unit} rescued`,
          timestamp: donation.completedAt,
          source: donation.source,
        })
      }
    }
    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)
  }, [donations])

  const handleReset = () => {
    const confirmed = window.confirm('Reset all local donations and restore the original sample records?')
    if (!confirmed) return
    resetDemoData()
    setNotice('Demo data was reset to the original sample records.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-700">Administrator workspace</p>
        }
        title="Admin overview"
        description="A quick view of users, donations and recent activity across the demo network."
        actions={
          <Button variant="secondary" icon={RotateCcw} onClick={handleReset}>
            Reset demo data
          </Button>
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

      <DemoBanner>
        <span className="font-semibold">Demo workspace.</span> This overview combines sample records with donations
        stored in this browser. It is not connected to the live database.
      </DemoBanner>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={totalUsers}
          sub={`${sampleUsers.length} sample · ${localOnlyUsers} local`}
          icon={Users}
          tone="sky"
        />
        <StatCard
          label="Total donations"
          value={totalDonations}
          sub={`${sampleCount} sample · ${localCount} local`}
          icon={ClipboardList}
          tone="forest"
        />
        <StatCard
          label="Pending donations"
          value={pendingCount}
          sub={`${availableCount} available · ${claimedCount} claimed`}
          icon={HandHeart}
          tone="amber"
        />
        <StatCard
          label="Completed donations"
          value={completedCount}
          sub={`${completionRate}% of all donations`}
          icon={CircleCheck}
          tone="emerald"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/[0.06] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-forest-950">Recent activity</h2>
            <p className="mt-0.5 text-[13px] text-ink-muted">Latest 10 events from sample and local donations.</p>
          </div>
          <Badge tone="neutral">{activities.length} events</Badge>
        </div>

        {activities.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-ink-muted">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-forest-900/[0.05]">
            {activities.map((activity) => {
              const style = ACTIVITY_STYLES[activity.type]
              const Icon = style.icon
              return (
                <li key={activity.id} className="flex items-start gap-3.5 px-5 py-4">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                      style.className,
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-forest-950">{activity.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{activity.detail}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-xs text-ink-muted">{timeAgo(activity.timestamp)}</span>
                    <Badge tone={activity.source === 'sample' ? 'neutral' : 'emerald'} className="px-2 py-0.5 text-[10px]">
                      {activity.source === 'sample' ? 'Sample' : 'Local'}
                    </Badge>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
