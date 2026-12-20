import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CircleCheck, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { homeForRole, isPathAllowedForRole } from '../lib/roles'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/FormControls'
import { DemoBanner } from '../components/ui/DemoBanner'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: { email?: string; password?: string } = {}
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (password.length === 0) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const user = await login({ email, password })
      // Only return to the saved page when the role can open it. Otherwise open the role's own dashboard.
      const target = from && isPathAllowedForRole(user.role, from) ? from : homeForRole(user.role)
      navigate(target, { replace: true })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Sign in failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-[1fr_1.05fr]">
      {/* Form panel */}
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <Logo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-ink-soft transition hover:bg-forest-900/5 hover:text-forest-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-[28px] font-extrabold text-forest-950">Welcome back</h1>
          <p className="mt-1.5 text-sm text-ink-soft">Sign in to your RescueLoop workspace.</p>

          <DemoBanner tone="forest" className="mt-6">
            <span className="font-semibold">Secure sign-in.</span> Use your account email and password. Your role is
            loaded from your profile.
          </DemoBanner>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Field label="Email" htmlFor="login-email" error={errors.email} required>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@organisation.org"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setFormError(null)
                }}
                invalid={Boolean(errors.email)}
                disabled={submitting}
              />
            </Field>

            <Field label="Password" htmlFor="login-password" error={errors.password} required>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setFormError(null)
                }}
                invalid={Boolean(errors.password)}
                disabled={submitting}
              />
            </Field>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-red-700"
              >
                {formError}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" icon={LogIn} disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            New to RescueLoop?{' '}
            <Link to="/register" className="font-semibold text-forest-900 underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-forest-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lime-bright/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-forest-100">
            Arbiter Hacks V1 · Rethinking Waste
          </span>
          <h2 className="mt-8 max-w-md text-4xl font-extrabold leading-[1.12] text-white">
            Rescue food. <span className="text-lime-bright">Feed people.</span> Waste less.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-forest-200/80">
            One workspace for the kitchens that have surplus food and the NGOs that can put it to good use.
          </p>

          <ul className="mt-10 space-y-4">
            {[
              'Role-based workspaces for donors, NGOs and administrators',
              'Rule-based donation assistant that turns a sentence into donation details',
              'Impact dashboard with live database totals and clearly labelled sample data',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-forest-100/90">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime-bright" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-bright">Secure access</p>
          <p className="mt-2 text-sm leading-relaxed text-forest-100/85">
            Your session is protected by Supabase Auth. After sign-in, RescueLoop opens the workspace for the role saved
            in your profile.
          </p>
        </div>
      </div>
    </div>
  )
}
