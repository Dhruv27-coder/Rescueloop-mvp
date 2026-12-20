import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ChartColumn,
  CirclePlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { ROLE_META } from '../../lib/roles'
import { cn } from '../../lib/cn'
import { initials } from '../../lib/format'
import { Logo } from '../ui/Logo'
import { Badge } from '../ui/Badge'

interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  donor: [
    { label: 'Overview', to: '/donor', icon: LayoutDashboard, end: true },
    { label: 'Create donation', to: '/donor/new', icon: CirclePlus },
    { label: 'Assistant', to: '/donor/assistant', icon: Sparkles },
    { label: 'Impact', to: '/impact', icon: ChartColumn },
  ],
  ngo: [
    { label: 'Available food', to: '/ngo', icon: UtensilsCrossed, end: true },
    { label: 'Impact', to: '/impact', icon: ChartColumn },
  ],
  admin: [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Impact', to: '/impact', icon: ChartColumn },
  ],
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null

  const items = NAV_BY_ROLE[user.role]

  const handleLogout = async () => {
    await logout()
    // Replace the history entry so the previous user's dashboard cannot reopen with Back.
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-2 pt-6">
        <Logo to={ROLE_META[user.role].home} variant="light" />
      </div>
      <div className="px-5 pt-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-forest-100">
          {ROLE_META[user.role].label} workspace
        </span>
      </div>

      <nav className="mt-6 flex-1 space-y-1 px-3" aria-label="Dashboard navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white/10 text-white shadow-[inset_2px_0_0_0_#c2ee6b]'
                  : 'text-forest-200/80 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-2xl bg-white/[0.06] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-bright text-[13px] font-bold text-forest-950">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-forest-200/70">{user.organization}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            void handleLogout()
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-forest-100 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  )
}

export function DashboardLayout() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!user) return null

  return (
    <div className="min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-forest-950 lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="absolute inset-0 bg-forest-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-forest-950 shadow-lift">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-2 text-forest-100 transition hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-forest-900/[0.06] bg-cream/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-forest-900 transition hover:bg-forest-900/5 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <Logo compact to={ROLE_META[user.role].home} />
              </div>
              <div className="hidden items-center gap-2.5 lg:flex">
                {user.role === 'donor' && (
                  <>
                    <Badge tone="emerald">Live donations</Badge>
                    <span className="text-xs text-ink-muted">Saved to your account</span>
                  </>
                )}
                {user.role === 'ngo' && (
                  <>
                    <Badge tone="emerald">Live listings</Badge>
                    <span className="text-xs text-ink-muted">Claims are saved to your account</span>
                  </>
                )}
                {user.role === 'admin' && (
                  <>
                    <Badge tone="amber">Demo mode</Badge>
                    <span className="text-xs text-ink-muted">Data is stored only in this browser</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-[13px] font-semibold leading-tight text-forest-950">{user.name}</p>
                <p className="text-[11px] leading-tight text-ink-muted">{ROLE_META[user.role].label}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-900 text-xs font-bold text-lime-bright">
                {initials(user.name)}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">
            {/* Remount the page when the signed-in user changes, so no state carries over. */}
            <Outlet key={`${user.id}-${user.role}`} />
          </div>
        </main>
      </div>
    </div>
  )
}
