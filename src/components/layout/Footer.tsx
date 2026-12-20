import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { Logo } from '../ui/Logo'

export function Footer() {
  return (
    <footer className="bg-forest-950 text-forest-100">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo variant="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-forest-200/80">
              An intelligent food rescue network connecting surplus food with organizations that can put it to good
              use.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-forest-100/85">
              <Heart className="h-3.5 w-3.5 text-lime-bright" aria-hidden="true" />
              Built for Arbiter Hacks V1 · Rethinking Waste
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200/80">
              <li>
                <a href="#how-it-works" className="transition hover:text-lime-bright">
                  How it works
                </a>
              </li>
              <li>
                <a href="#features" className="transition hover:text-lime-bright">
                  Features
                </a>
              </li>
              <li>
                <a href="#impact" className="transition hover:text-lime-bright">
                  Impact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Workspaces</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200/80">
              <li>
                <Link to="/register?role=donor" className="transition hover:text-lime-bright">
                  For food donors
                </Link>
              </li>
              <li>
                <Link to="/register?role=ngo" className="transition hover:text-lime-bright">
                  For NGOs and volunteers
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-lime-bright">
                  For administrators
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Get started</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-200/80">
              <li>
                <Link to="/login" className="transition hover:text-lime-bright">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-lime-bright">
                  Create an account
                </Link>
              </li>
              <li>
                <Link to="/impact" className="transition hover:text-lime-bright">
                  Impact dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-forest-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 RescueLoop. Built for Arbiter Hacks V1.</p>
          <p>Accounts, donations and claims are stored in Supabase. Sample and local demo data are always labelled.</p>
        </div>
      </div>
    </footer>
  )
}
