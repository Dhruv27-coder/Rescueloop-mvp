import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { DonationsProvider } from './context/DonationsContext'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { DashboardLayout } from './components/layout/DashboardLayout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DonorDashboard from './pages/donor/DonorDashboard'
import CreateDonationPage from './pages/donor/CreateDonationPage'
import AssistantPage from './pages/donor/AssistantPage'
import NgoDashboard from './pages/ngo/NgoDashboard'
import AdminDashboard from './pages/admin/AdminDashboard'
import NotFoundPage from './pages/NotFoundPage'

// Recharts is heavy, so the impact dashboard loads in its own chunk.
const ImpactPage = lazy(() => import('./pages/ImpactPage'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <DonationsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            {/* Short links for the donor workspace. They still pass through the donor route guard. */}
            <Route path="/assistant" element={<Navigate to="/donor/assistant" replace />} />
            <Route path="/donor/create" element={<Navigate to="/donor/new" replace />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route
                  path="/impact"
                  element={
                    <Suspense fallback={<p className="py-16 text-center text-sm text-ink-muted">Loading impact dashboard…</p>}>
                      <ImpactPage />
                    </Suspense>
                  }
                />

                <Route element={<ProtectedRoute roles={['donor']} />}>
                  <Route path="/donor" element={<DonorDashboard />} />
                  <Route path="/donor/new" element={<CreateDonationPage />} />
                  <Route path="/donor/assistant" element={<AssistantPage />} />
                </Route>

                <Route element={<ProtectedRoute roles={['ngo']} />}>
                  <Route path="/ngo" element={<NgoDashboard />} />
                </Route>

                <Route element={<ProtectedRoute roles={['admin']} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </DonationsProvider>
    </AuthProvider>
  )
}
