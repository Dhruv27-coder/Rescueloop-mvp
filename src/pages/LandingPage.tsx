import {
  ArrowDown,
  ArrowRight,
  ChartColumn,
  CircleCheck,
  ClipboardList,
  HandHeart,
  LayoutDashboard,
  MapPin,
  PackageCheck,
  Plug,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PublicNavbar } from '../components/layout/PublicNavbar'
import { Footer } from '../components/layout/Footer'
import { ButtonLink } from '../components/ui/Button'
import { buttonStyles } from '../lib/buttonStyles'
import { Badge } from '../components/ui/Badge'
import { SAMPLE_IMPACT } from '../data/sampleData'
import { formatNumber } from '../lib/format'

const PROBLEM_STATS = [
  { value: '1/3', label: 'of food produced for people is lost or wasted', source: 'FAO' },
  { value: '733M', label: 'people faced hunger in 2023', source: 'FAO, SOFI 2024' },
  { value: '8–10%', label: 'of global greenhouse gas emissions come from food waste', source: 'UNEP' },
]

const STEPS: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: ClipboardList,
    title: 'List the surplus',
    text: 'A restaurant, hotel, canteen or event organizer adds surplus food with quantity, pickup location and deadline.',
  },
  {
    icon: Sparkles,
    title: 'Describe it in plain words',
    text: 'The donation assistant turns a simple sentence into structured details. The donor reviews and edits them before publishing.',
  },
  {
    icon: HandHeart,
    title: 'Nearby NGOs claim it',
    text: 'NGOs and volunteer teams see available food, check the pickup window and claim what they can collect in time.',
  },
  {
    icon: PackageCheck,
    title: 'Collect and measure',
    text: 'The food is picked up and marked as collected. The impact dashboard records the rescued food and successful collections.',
  },
]

const FEATURES: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: Sparkles,
    title: 'Rule-based donation assistant',
    text: 'Type what is left in plain words. A local, rule-based parser extracts food name, quantity, category and description for quick review. No generative AI is used.',
  },
  {
    icon: ClipboardList,
    title: 'Live donation board',
    text: 'NGOs see every available donation with quantity, location and pickup deadline in one clear, searchable list.',
  },
  {
    icon: HandHeart,
    title: 'One-tap claiming',
    text: 'NGOs claim a donation and mark it collected after pickup, so every donor sees the real status.',
  },
  {
    icon: ChartColumn,
    title: 'Impact dashboard',
    text: 'Track food rescued, successful donations and collections with simple charts. Sample data is always labelled.',
  },
  {
    icon: LayoutDashboard,
    title: 'Role-based workspaces',
    text: 'Separate views for donors, NGOs and administrators, each showing only what that role needs.',
  },
  {
    icon: Plug,
    title: 'Live Supabase backend',
    text: 'Accounts, donations, claims and live impact totals are stored in Supabase with row-level security. Map-based pickup views are not included yet.',
  },
]

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg px-4 py-10 sm:px-10 lg:max-w-none lg:px-6">
      <div className="absolute -right-6 top-0 h-64 w-64 rounded-full bg-lime-bright/40 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-8 left-0 h-56 w-56 rounded-full bg-emerald-300/30 blur-3xl" aria-hidden="true" />

      <div className="relative sm:pt-24">
        {/* Main donation card */}
        <div className="relative z-10 ml-auto w-[94%] rounded-3xl border border-forest-900/[0.07] bg-white p-5 shadow-lift sm:p-6">
          <div className="flex items-center justify-between">
            <Badge tone="emerald">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Available now
            </Badge>
            <span className="text-xs text-ink-muted">2 min ago</span>
          </div>

          <div className="mt-4 flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest-100 text-forest-800">
              <UtensilsCrossed className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-forest-950">Vegetable Pulao</h3>
              <p className="text-sm text-ink-soft">Spice Route Restaurant · Cooked Meal</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-cream px-3.5 py-3">
              <p className="text-[11px] font-medium text-ink-muted">Quantity</p>
              <p className="mt-0.5 text-sm font-bold text-forest-950">100 plates</p>
            </div>
            <div className="rounded-xl bg-cream px-3.5 py-3">
              <p className="text-[11px] font-medium text-ink-muted">Pickup by</p>
              <p className="mt-0.5 text-sm font-bold text-forest-950">Today, 6:30 PM</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-xl border border-forest-900/[0.07] px-3.5 py-3 text-[13px] text-ink-soft">
            <MapPin className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            14 MG Road, Pune · 2.4 km away
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-forest-900 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-bright text-[11px] font-bold text-forest-950">
                HF
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Hope Foundation</p>
                <p className="text-[11px] text-forest-200/80">Volunteer team ready</p>
              </div>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-lime-bright">Claimed</span>
          </div>
        </div>

        {/* Floating card: meals rescued */}
        <div className="absolute -top-6 left-0 z-20 hidden w-44 rounded-2xl border border-forest-900/[0.07] bg-white p-4 shadow-lift sm:block">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-ink-muted">Meals rescued</p>
            <span className="rounded-full bg-stone-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-muted">
              Sample
            </span>
          </div>
          <p className="mt-1 font-display text-2xl font-extrabold text-forest-950">12,480</p>
          <div className="mt-2 flex h-9 items-end gap-1" aria-hidden="true">
            {[35, 50, 42, 64, 58, 76, 90].map((height, index) => (
              <span
                key={index}
                className="w-full rounded-sm bg-emerald-500/80"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        {/* Floating card: pickup confirmed */}
        <div className="absolute -bottom-12 -left-2 z-20 hidden w-56 rounded-2xl border border-forest-900/[0.07] bg-white p-4 shadow-lift sm:block">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-soft text-forest-900">
              <CircleCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-forest-950">Pickup confirmed</p>
              <p className="text-[11px] text-ink-muted">Volunteer arrives in 12 min</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream">
      <PublicNavbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-40">
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full bg-lime-bright/25 blur-3xl" />
            <div className="absolute -left-24 top-48 h-72 w-72 rounded-full bg-forest-100/70 blur-3xl" />
          </div>

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-forest-900/10 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-forest-800 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Arbiter Hacks V1 · Theme: Rethinking Waste
              </span>

              <h1 className="mt-6 text-[40px] font-extrabold leading-[1.08] tracking-tight text-forest-950 sm:text-5xl lg:text-[56px]">
                Turn Surplus Food Into{' '}
                <span className="bg-[linear-gradient(transparent_64%,#c2ee6b_64%)] px-1">Shared Resources.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                An intelligent food rescue network connecting surplus food with organizations that can put it to good
                use.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/register" size="lg" iconRight={ArrowRight}>
                  Start rescuing food
                </ButtonLink>
                <a href="#how-it-works" className={buttonStyles('secondary', 'lg')}>
                  See how it works
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Free for NGOs and volunteers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Secure email sign-in
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  No setup needed
                </span>
              </div>
            </div>

            <HeroVisual />
          </div>
        </section>

        {/* Problem statement */}
        <section className="border-y border-forest-900/[0.06] bg-white/60 py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">The problem</p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl">
                  Good food is thrown away while people go hungry.
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
                  Every day, kitchens, canteens and event venues throw away edible food simply because no one can
                  collect it in time. At the same time, NGOs and community kitchens nearby are short of meals.
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                  RescueLoop closes that gap with one simple loop: list the surplus, match it with a nearby receiver,
                  collect it in time, and record the impact.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {PROBLEM_STATS.map((stat) => (
                  <div
                    key={stat.value}
                    className="rounded-2xl border border-forest-900/[0.07] bg-white p-5 shadow-card"
                  >
                    <p className="font-display text-3xl font-extrabold tracking-tight text-forest-900">{stat.value}</p>
                    <p className="mt-2 text-sm leading-snug text-ink-soft">{stat.label}</p>
                    <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                      Source: {stat.source}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">How it works</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl">
                From surplus to shared in four steps
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                One clear loop connects the kitchen with the community. Every step is visible to the people who need
                it.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-forest-900/[0.07] bg-white p-6 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-lime-bright">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-display text-sm font-bold text-forest-900/25">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-forest-950">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-24 border-y border-forest-900/[0.06] bg-white/60 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Features</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl">
                Everything needed to run a food rescue loop
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                Simple tools for the people who have surplus food, the people who can collect it, and the people who
                keep the network running.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-forest-900/[0.07] bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-800">
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-forest-950">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Impact statistics */}
        <section id="impact" className="scroll-mt-24 bg-forest-950 py-20 text-white sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime-bright">Impact</p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                  What a working rescue network can do
                </h2>
              </div>
              <Badge className="w-fit bg-white/10 text-lime-bright ring-white/15">
                Sample data — for illustration only
              </Badge>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Meals rescued', value: formatNumber(SAMPLE_IMPACT.mealsRescued) },
                { label: 'Successful donations', value: formatNumber(SAMPLE_IMPACT.successfulDonations) },
                { label: 'Partner NGOs', value: formatNumber(SAMPLE_IMPACT.participatingNgos) },
                { label: 'Collection rate', value: `${SAMPLE_IMPACT.collectionRate}%` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.05] p-6">
                  <p className="font-display text-4xl font-extrabold tracking-tight text-lime-bright">{stat.value}</p>
                  <p className="mt-2 text-sm text-forest-100/85">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-forest-200/75">
                These figures are sample data and are not real impact. Signed-in users can see live database totals
                on the impact dashboard.
              </p>
              <ButtonLink to="/impact" variant="lime" iconRight={ArrowRight} className="shrink-0">
                Open impact dashboard
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-[32px] bg-forest-900 px-6 py-12 sm:px-12 sm:py-16">
              <div
                className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lime-bright/20 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime-bright">Join the loop</p>
                  <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                    Have surplus food today? Put it to good use.
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-forest-100/85">
                    Create a donor or NGO account and explore the full RescueLoop workspace in under a minute.
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                  <ButtonLink to="/register" variant="lime" size="lg" iconRight={ArrowRight}>
                    Create an account
                  </ButtonLink>
                  <ButtonLink to="/login" variant="dark-outline" size="lg">
                    Log in
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
