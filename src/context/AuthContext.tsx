import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { DemoUser, Role } from '../types'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const VALID_ROLES: Role[] = ['donor', 'ngo', 'admin']
const SIGNUP_ROLES: Role[] = ['donor', 'ngo']

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  organization: string
  email: string
  password: string
  role: Role
}

export interface RegisterResult {
  user: DemoUser | null
  needsEmailConfirmation: boolean
}

interface AuthContextValue {
  user: DemoUser | null
  loading: boolean
  login: (input: LoginInput) => Promise<DemoUser>
  register: (input: RegisterInput) => Promise<RegisterResult>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

interface ProfileRow {
  id: string
  name: string | null
  organization: string | null
  email: string | null
  role: string
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function friendlyAuthError(message: string | undefined, fallback: string): string {
  const text = (message ?? '').toLowerCase()
  if (text.includes('invalid login credentials')) return 'Email or password is incorrect.'
  if (text.includes('email not confirmed')) return 'Confirm your email address before you sign in.'
  if (text.includes('user already registered')) return 'An account with this email already exists.'
  if (text.includes('password should be at least')) return 'Use a password with at least 6 characters.'
  if (text.includes('unable to validate email address') || text.includes('invalid format')) {
    return 'Enter a valid email address.'
  }
  if (text.includes('rate limit') || text.includes('only request this after')) {
    return 'Too many attempts. Wait a minute and try again.'
  }
  if (text.includes('signups not allowed') || text.includes('signup is disabled')) {
    return 'New sign-ups are disabled for this project.'
  }
  if (text.includes('failed to fetch') || text.includes('network')) {
    return 'Cannot reach the authentication server. Check your connection and try again.'
  }
  return message && message.trim().length > 0 ? message : fallback
}

async function fetchProfile(userId: string): Promise<DemoUser> {
  let lastMessage = ''

  // The sign-up trigger creates the profile row. Retry briefly in case it is still being written.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, organization, email, role')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      lastMessage = error.message
    } else if (data) {
      const row = data as ProfileRow
      if (!VALID_ROLES.includes(row.role as Role)) {
        throw new Error('Your profile has an invalid role. Contact an administrator.')
      }
      return {
        id: row.id,
        name: row.name && row.name.trim().length > 0 ? row.name : 'User',
        organization: row.organization ?? '',
        email: row.email ?? '',
        role: row.role as Role,
      }
    }

    if (attempt < 3) await wait(300)
  }

  throw new Error(lastMessage || 'We could not load your profile. Try again in a moment.')
}

const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured. Add the project URL and publishable key to the .env file, then restart the dev server.'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const requestRef = useRef(0)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true

    const applySession = async (userId: string | null) => {
      const requestId = requestRef.current + 1
      requestRef.current = requestId

      if (!userId) {
        if (active && requestRef.current === requestId) {
          setUser(null)
          setLoading(false)
        }
        return
      }

      try {
        const profile = await fetchProfile(userId)
        if (active && requestRef.current === requestId) setUser(profile)
      } catch {
        if (active && requestRef.current === requestId) setUser(null)
      } finally {
        if (active && requestRef.current === requestId) setLoading(false)
      }
    }

    void supabase.auth.getSession().then(({ data }) => {
      if (active) void applySession(data.session?.user.id ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null
      // Defer Supabase calls outside the callback to avoid an auth lock deadlock.
      window.setTimeout(() => {
        if (active) void applySession(userId)
      }, 0)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const login = useCallback(async ({ email, password }: LoginInput): Promise<DemoUser> => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    if (error) throw new Error(friendlyAuthError(error.message, 'Sign in failed. Try again.'))
    if (!data.user) throw new Error('Sign in failed. Try again.')

    let profile: DemoUser
    try {
      profile = await fetchProfile(data.user.id)
    } catch (error) {
      await supabase.auth.signOut()
      throw new Error(error instanceof Error ? error.message : 'We could not load your profile.')
    }

    setUser(profile)
    setLoading(false)
    return profile
  }, [])

  const register = useCallback(async (input: RegisterInput): Promise<RegisterResult> => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)
    if (!SIGNUP_ROLES.includes(input.role)) {
      throw new Error('You can only register as a donor or an NGO.')
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        data: {
          name: input.name.trim(),
          organization: input.organization.trim(),
          role: input.role,
        },
      },
    })

    if (error) throw new Error(friendlyAuthError(error.message, 'Sign up failed. Try again.'))
    if (!data.user) throw new Error('Sign up failed. Try again.')

    // Supabase returns an empty identities array when the email is already registered.
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists.')
    }

    if (!data.session) {
      return { user: null, needsEmailConfirmation: true }
    }

    let profile: DemoUser
    try {
      profile = await fetchProfile(data.user.id)
    } catch (error) {
      await supabase.auth.signOut()
      throw new Error(error instanceof Error ? error.message : 'We could not load your profile.')
    }

    setUser(profile)
    setLoading(false)
    return { user: profile, needsEmailConfirmation: false }
  }, [])

  const logout = useCallback(async () => {
    try {
      if (isSupabaseConfigured) await supabase.auth.signOut()
    } catch {
      // Clear the local user even if the sign-out request fails.
    }
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
