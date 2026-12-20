import { ArrowLeft, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { homeForRole } from '../lib/roles'
import { Logo } from '../components/ui/Logo'
import { ButtonLink } from '../components/ui/Button'

export default function NotFoundPage() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-5 text-center">
      <Logo />
      <p className="mt-10 font-display text-6xl font-extrabold tracking-tight text-forest-900">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-forest-950">This page does not exist</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
        The page you are looking for may have moved, or the link is not correct.
      </p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <ButtonLink to="/" variant="secondary" icon={ArrowLeft}>
          Back to home
        </ButtonLink>
        {user && (
          <ButtonLink to={homeForRole(user.role)} icon={LayoutDashboard}>
            Open dashboard
          </ButtonLink>
        )}
      </div>
    </div>
  )
}
