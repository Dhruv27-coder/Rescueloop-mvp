import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartColumn, ChartPie, CircleCheck, ClipboardList, HeartHandshake, PackageCheck, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDonations } from '../context/DonationsContext'
import { SAMPLE_CATEGORY_SPLIT, SAMPLE_COLLECTIONS, SAMPLE_IMPACT, createSampleDailyDonations } from '../data/sampleData'
import { CATEGORY_META } from '../lib/donationMeta'
import { formatNumber } from '../lib/format'
import { fetchImpactSummary } from '../lib/impactApi'
import type { ImpactSummary } from '../lib/impactApi'
import { PageHeader } from '../components/ui/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid rgba(20,61,43,0.1)',
  boxShadow: '0 12px 30px -12px rgba(20,61,43,0.25)',
  fontSize: 12,
  padding: '10px 12px',
}

const axisTick = { fontSize: 11, fill: '#7c8781' }

export default function ImpactPage() {
  const { donations } = useDonations()

  const local = donations.filter((donation) => donation.source === 'local')
  const localCompleted = local.filter((donation) => donation.status === 'completed')
  const localActive = local.filter((donation) => donation.status !== 'completed')
  const localRescuedByUnit = localCompleted.reduce<Record<string, number>>((totals, donation) => {
    totals[donation.unit] = (totals[donation.unit] ?? 0) + donation.quantity
    return totals
  }, {})
  const localRescuedLabel =
    Object.entries(localRescuedByUnit)
      .filter(([, quantity]) => quantity > 0)
      .map(([unit, quantity]) => `${formatNumber(quantity)} ${unit}`)
      .join(', ') || '0'
  const localNgos = new Set(local.filter((donation) => donation.claimedBy).map((donation) => donation.claimedBy)).size

  const [liveStats, setLiveStats] = useState<ImpactSummary | null>(null)
  const [liveStatsLoading, setLiveStatsLoading] = useState(true)
  const [liveStatsError, setLiveStatsError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchImpactSummary()
      .then((stats) => {
        if (!active) return
        setLiveStats(stats)
        setLiveStatsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setLiveStatsError(err.message)
        setLiveStatsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const dailyData = createSampleDailyDonations()

  const handleRefreshLiveStats = () => {
    setLiveStatsLoading(true)
    setLiveStatsError(null)
    fetchImpactSummary()
      .then((stats) => {
        setLiveStats(stats)
        setLiveStatsLoading(false)
      })
      .catch((err) => {
        setLiveStatsError(err.message)
        setLiveStatsLoading(false)
      })
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Impact dashboard"
        description="See what the rescue loop has achieved. Local activity and sample data are shown separately and labelled clearly."
      />

      <div className="rounded-2xl border border-forest-900/10 bg-forest-50 px-4 py-3.5 text-[13px] leading-relaxed text-forest-900">
        <span className="font-semibold">How to read this page.</span> "Local activity" is calculated from donations
        stored in this browser. "Sample impact" is illustrative demo data and is not real-world impact.
      </div>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-forest-950">Local activity</h2>
            <p className="mt-0.5 text-[13px] text-ink-soft">
              Calculated from donations created in this browser. Sample records are not included.
            </p>
          </div>
          <Badge tone="emerald" className="w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Live from this browser
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total food rescued"
            value={localRescuedLabel}
            sub="Food by unit type"
            icon={PackageCheck}
            tone="emerald"
          />
          <StatCard
            label="Successful donations"
            value={formatNumber(localCompleted.length)}
            sub="Marked as collected"
            icon={CircleCheck}
            tone="forest"
          />
          <StatCard
            label="Active donations"
            value={formatNumber(localActive.length)}
            sub="Available or claimed"
            icon={ClipboardList}
            tone="amber"
          />
          <StatCard
            label="Participating NGOs"
            value={formatNumber(localNgos)}
            sub="NGOs that claimed local food"
            icon={HeartHandshake}
            tone="sky"
          />
        </div>

        {local.length === 0 && (
          <p className="text-[13px] text-ink-muted">
            No local activity yet. Create a donation as a donor and mark it collected as an NGO to see real numbers
            here.
          </p>
        )}
      </section>

      <section className="space-y-4" id="live-impact-section">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-forest-950">Live impact</h2>
            <p className="mt-0.5 text-[13px] text-ink-soft">
              Real-time statistics from the database.
            </p>
          </div>
          <Badge tone="emerald" className="w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Live database
          </Badge>
          <button
            className="rounded-md bg-emerald-700 px-4 py-2 text-white text-[13px] hover:bg-emerald-800 disabled:opacity-50"
            onClick={handleRefreshLiveStats}
            disabled={liveStatsLoading}
          >
            Refresh
          </button>
        </div>

        {liveStatsLoading && (
          <p className="text-[13px] text-ink-muted">Loading live impact statistics from database...</p>
        )}

        {liveStatsError && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-red-900 text-[13px] mb-3">
            {liveStatsError}
            <button
              className="mt-2 rounded-md bg-red-500 px-4 py-2 text-white text-[13px] hover:bg-red-600"
              onClick={handleRefreshLiveStats}
            >
              Retry
            </button>
          </div>
        )}

        {liveStats && !liveStatsLoading && !liveStatsError && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total donations"
              value={formatNumber(liveStats.total_donations)}
              sub="Total donations recorded"
              icon={PackageCheck}
              tone="forest"
            />
            <StatCard
              label="Available donations"
              value={formatNumber(liveStats.available_donations)}
              sub="Food still available for collection"
              icon={ClipboardList}
              tone="amber"
            />
            <StatCard
              label="Currently claimed"
              value={formatNumber(liveStats.claimed_donations)}
              sub="Food claimed by NGOs (not yet completed)"
              icon={HeartHandshake}
              tone="sky"
            />
            <StatCard
              label="Completed collections"
              value={formatNumber(liveStats.completed_donations)}
              sub="Food successfully rescued"
              icon={CircleCheck}
              tone="emerald"
            />
            {liveStats.completed_quantity_by_unit && Object.keys(liveStats.completed_quantity_by_unit).length > 0 && (
              <StatCard
                label="Completed quantity"
                value={
                  Object.entries(liveStats.completed_quantity_by_unit)
                    .filter(([_unit, qty]) => (qty ?? 0) > 0)
                    .map(([unit, qty]) => formatNumber(qty) + ' ' + unit)
                    .join(', ')
                }
                sub="Food by unit type"
                icon={PackageCheck}
                tone="emerald"
              />
            )}
            <StatCard
              label="Participating NGOs"
              value={formatNumber(liveStats.participating_ngos)}
              sub="Partner organizations with donations"
              icon={HeartHandshake}
              tone="sky"
            />
          </div>
        )}

        {!liveStatsLoading && !liveStatsError && !liveStats && (
          <p className="text-[13px] text-ink-muted">
            No live impact statistics available.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-forest-950">Sample impact</h2>
            <p className="mt-0.5 text-[13px] text-ink-soft">
              Illustrative figures and charts for the demo. These are not real impact numbers.
            </p>
          </div>
          <Badge tone="amber" className="w-fit">
            Sample data -- not real impact
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total food rescued"
            value={formatNumber(SAMPLE_IMPACT.mealsRescued)}
            sub="Meals rescued"
            icon={PackageCheck}
            tone="emerald"
            badge={<Badge tone="neutral">Sample</Badge>}
          />
          <StatCard
            label="Successful donations"
            value={formatNumber(SAMPLE_IMPACT.successfulDonations)}
            sub="Completed collections"
            icon={CircleCheck}
            tone="forest"
            badge={<Badge tone="neutral">Sample</Badge>}
          />
          <StatCard
            label="Active donations"
            value={formatNumber(SAMPLE_IMPACT.activeDonations)}
            sub="Open listings"
            icon={ClipboardList}
            tone="amber"
            badge={<Badge tone="neutral">Sample</Badge>}
          />
          <StatCard
            label="Participating NGOs"
            value={formatNumber(SAMPLE_IMPACT.participatingNgos)}
            sub="Partner organizations"
            icon={HeartHandshake}
            tone="sky"
            badge={<Badge tone="neutral">Sample</Badge>}
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-5 sm:p-6 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-forest-950">
                  <TrendingUp className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  Daily donations
                </h3>
                <p className="mt-0.5 text-[13px] text-ink-muted">Donations listed per day over the last 14 days.</p>
              </div>
              <Badge tone="neutral">Sample</Badge>
            </div>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dailyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2a6f54" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#2a6f54" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(20,61,43,0.08)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
                  <YAxis tickLine={false} axisLine={false} tick={axisTick} allowDecimals={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: '#143d2b', fontWeight: 600 }}
                    formatter={(value) => [String(value) + ' donations', 'Listed']}
                  />
                  <Area
                    type="monotone"
                    dataKey="donations"
                    stroke="#2a6f54"
                    strokeWidth={2.5}
                    fill="url(#dailyFill)"
                    activeDot={{ r: 4, fill: '#143d2b' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-forest-950">
                  <ChartPie className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  Food categories
                </h3>
                <p className="mt-0.5 text-[13px] text-ink-muted">Share of donations by food category.</p>
              </div>
              <Badge tone="neutral">Sample</Badge>
            </div>
            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={SAMPLE_CATEGORY_SPLIT}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={82}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {SAMPLE_CATEGORY_SPLIT.map((entry) => (
                      <Cell key={entry.name} fill={CATEGORY_META[entry.name].color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(value) => [String(value) + '%', 'Share']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
              {SAMPLE_CATEGORY_SPLIT.map((entry) => (
                <li key={entry.name} className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: CATEGORY_META[entry.name].color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{entry.name}</span>
                  </span>
                  <span className="font-semibold text-forest-950">{entry.value}%</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-forest-950">
                  <ChartColumn className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  Successful collections
                </h3>
                <p className="mt-0.5 text-[13px] text-ink-muted">Donations listed compared with successful collections per week.</p>
              </div>
              <Badge tone="neutral">Sample</Badge>
            </div>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SAMPLE_COLLECTIONS} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(20,61,43,0.08)" />
                  <XAxis dataKey="week" tickLine={false} axisLine={false} tick={axisTick} />
                  <YAxis tickLine={false} axisLine={false} tick={axisTick} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(20,61,43,0.04)' }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
                  <Bar dataKey="listed" name="Listed" fill="#bcdfcd" radius={[5, 5, 0, 0]} maxBarSize={18} />
                  <Bar dataKey="collected" name="Collected" fill="#2a6f54" radius={[5, 5, 0, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>
    </div>
  )
}