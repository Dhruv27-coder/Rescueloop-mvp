import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CircleCheck, UserPlus } from 'lucide-react'
import type { Role } from '../types'
import { useAuth } from '../context/AuthContext'
import { ROLES, ROLE_META, homeForRole } from '../lib/roles'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/FormControls'
import { DemoBanner } from '../components/ui/DemoBanner'
import { RoleSelector } from '../components/auth/RoleSelector'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SIGNUP_ROLES: Role[] = ROLES.filter((role) => role !== 'admin')

interface FormErrors {
  name?: string
  organization?: string
  email?: string
  password?: string
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const roleParam = searchParams.get('role')
  const initialRole: Role = SIGNUP_ROLES.includes(roleParam as Role) ? (roleParam as Role) : 'donor'

  const [name, setName] = useState('')
  const [organization, setOrganization] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>(initialRole)
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (name.trim().length < 2) nextErrors.name = 'Enter your full name.'
    if (organization.trim().length < 2) nextErrors.organization = 'Enter your organization or institution name.'
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (password.length < 6) nextErrors.password = 'Use at least 6 characters.'
    setErrors(nextErrors)
    setFormError(null)
    setNotice(null)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await register({ name, organization, email, password, role })
      if (result.needsEmailConfirmation) {
        setNotice('Account created. Check your email inbox for a confirmation link, then sign in.')
        setPassword('')
        return
      }
      if (result.user) {
        navigate(homeForRole(result.user.role), { replace: true })
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Sign up failed. Try again.')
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
          <h1 className="text-[28px] font-extrabold text-forest-950">Create your account</h1>
          <p className="mt-1.5 text-sm text-ink-soft">Pick your role and start exploring the RescueLoop workspace.</p>

          <DemoBanner tone="forest" className="mt-6">
            <span className="font-semibold">Create your account.</span> Sign up as a Food Donor or an NGO. Your details
            are stored securely in Supabase. Admin accounts are added by the RescueLoop team.
          </DemoBanner>

          {notice && (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50 px-4 py-3 text-[13px] leading-relaxed text-emerald-900"
            >
              <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="flex-1">{notice}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Field label="Full name" htmlFor="register-name" error={errors.name} required>
              <Input
                id="register-name"
                autoComplete="name"
                placeholder="e.g. Ananya Singh"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setFormError(null)
                }}
                invalid={Boolean(errors.name)}
                disabled={submitting}
              />
            </Field>

            <Field
              label="Organization or institution"
              htmlFor="register-organization"
              error={errors.organization}
              hint="For example: a restaurant, hotel, college canteen, event team or NGO."
              required
            >
              <Input
                id="register-organization"
                autoComplete="organization"
                placeholder="e.g. City College Canteen"
                value={organization}
                onChange={(event) => {
                  setOrganization(event.target.value)
                  setFormError(null)
                }}
                invalid={Boolean(errors.organization)}
                disabled={submitting}
              />
            </Field>

            <Field label="Email" htmlFor="register-email" error={errors.email} required>
              <Input
                id="register-email"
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

            <Field
              label="Password"
              htmlFor="register-password"
              error={errors.password}
              hint="At least 6 characters."
              required
            >
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="Create a password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setFormError(null)
                }}
                invalid={Boolean(errors.password)}
                disabled={submitting}
              />
            </Field>

            <div>
              <p className="mb-2 text-[13px] font-medium text-ink">
                Your role <span className="text-emerald-600">*</span>
              </p>
              <RoleSelector value={role} onChange={setRole} roles={SIGNUP_ROLES} />
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-red-700"
              >
                {formError}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" icon={UserPlus} disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-forest-900 underline-offset-4 hover:underline">
              Log in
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
            Your role shapes <span className="text-lime-bright">your workspace.</span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-forest-200/80">
            Choose the role that fits you best. Your role is saved in your profile and decides which workspace opens
            after sign-in.
          </p>

          <div className="mt-10 space-y-3">
            {ROLES.map((roleKey) => (
              <div
                key={roleKey}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4"
              >
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime-bright" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-white">{ROLE_META[roleKey].label}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-forest-200/75">
                    {ROLE_META[roleKey].description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs leading-relaxed text-forest-200/60">
          RescueLoop · Surplus food rescue network
        </p>
      </div>
    </div>
  )
}
