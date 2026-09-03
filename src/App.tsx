import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { supabase } from './lib/supabase'
import './lib/i18n'
import { useAuthStore, useThemeStore } from './stores'
import { Navbar } from './components/shared/Navbar'
import { LoadingScreen } from './components/shared/Feedback'
import type { Profile } from './types'

// Pages
import { LoginPage } from './pages/LoginPage'
import { OwnerDashboard } from './pages/OwnerDashboard'
import { EmployeeHome } from './pages/EmployeeHome'
import { StudentListPage } from './pages/school/StudentListPage'
import { RegisterStudentPage } from './pages/school/RegisterStudentPage'
import { StudentDetailPage } from './pages/school/StudentDetailPage'
import { OverdueStudentsPage } from './pages/school/OverdueStudentsPage'
import { RecordPaymentPage } from './pages/school/RecordPaymentPage'
import { SchoolHistoryPage } from './pages/school/SchoolHistoryPage'
import { SchoolEmployeesPage } from './pages/school/SchoolEmployeesPage'
import { SchoolEmployeeFormPage } from './pages/school/SchoolEmployeeFormPage'
import { SchoolEmployeeDetailPage } from './pages/school/SchoolEmployeeDetailPage'
import { EmployeeListPage } from './pages/salon/EmployeeListPage'
import { EmployeeFormPage } from './pages/salon/EmployeeFormPage'
import { EmployeeDetailPage } from './pages/salon/EmployeeDetailPage'
import { IncomeReportPage } from './pages/salon/IncomeReportPage'
import { WriteDailyIncomePage } from './pages/salon/WriteDailyIncomePage'
import { StockListPage } from './pages/salon/StockListPage'
import { StockFormPage } from './pages/salon/StockFormPage'
import { SalonHistoryPage } from './pages/salon/SalonHistoryPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

// Helper: where should a user land after login?
function homeFor(profile: Profile | null) {
  if (!profile) return '/login'
  return profile.role === 'owner' ? '/dashboard' : '/employee-home'
}

function AppLayout() {
  const { profile } = useAuthStore()
  const location = useLocation()
  if (location.pathname === '/login') return null
  if (!profile) return null
  return <Navbar />
}

// Role-aware protected route
function ProtectedRoute({
  children,
  allow,
}: {
  children: React.ReactNode
  // 'all' = any logged-in user, 'owner' = owner only,
  // 'school' = owner | school_employee, 'salon' = owner | salon_employee
  allow: 'all' | 'owner' | 'school' | 'salon'
}) {
  const { profile } = useAuthStore()
  if (!profile) return <Navigate to="/login" replace />

  const role = profile.role
  const allowed =
    allow === 'all'   ? true :
    allow === 'owner' ? role === 'owner' :
    allow === 'school'? role === 'owner' || role === 'school_employee' :
    allow === 'salon' ? role === 'owner' || role === 'salon_employee' :
    false

  if (!allowed) return <Navigate to={homeFor(profile)} replace />
  return <>{children}</>
}

function App() {
  const { profile, setProfile } = useAuthStore()
  const { theme } = useThemeStore()
  const [loading, setLoading] = useState(true)

  // Sync theme → <html class="dark">
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user && !profile) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle()
        if (data) setProfile(data)
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          setProfile(null)
        } else if (session?.user && !profile) {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle()
          if (data) setProfile(data)
        }
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <LoadingScreen />

  return (
    <BrowserRouter>
      <AppLayout />
      <main className="max-w-6xl mx-auto px-4 py-6 min-h-screen dark:bg-gray-900 transition-colors">
        <Routes>
          {/* Login — redirect if already logged in */}
          <Route path="/login" element={
            profile
              ? <Navigate to={homeFor(profile)} replace />
              : <LoginPage />
          } />

          {/* ── OWNER ONLY ───────────────────────────────── */}
          <Route path="/dashboard" element={
            <ProtectedRoute allow="owner"><OwnerDashboard /></ProtectedRoute>
          } />
          <Route path="/salon/employees" element={
            <ProtectedRoute allow="owner"><EmployeeListPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees/add" element={
            <ProtectedRoute allow="owner"><EmployeeFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees/:id/edit" element={
            <ProtectedRoute allow="owner"><EmployeeFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees/:id" element={
            <ProtectedRoute allow="owner"><EmployeeDetailPage /></ProtectedRoute>
          } />
          <Route path="/salon/income" element={
            <ProtectedRoute allow="owner"><IncomeReportPage /></ProtectedRoute>
          } />
          <Route path="/salon/stock/add" element={
            <ProtectedRoute allow="owner"><StockFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/stock/:id/edit" element={
            <ProtectedRoute allow="owner"><StockFormPage /></ProtectedRoute>
          } />

          {/* ── SCHOOL: owner + school_employee ──────────── */}
          <Route path="/school/:type/students" element={
            <ProtectedRoute allow="school"><StudentListPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/students/register" element={
            <ProtectedRoute allow="school"><RegisterStudentPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/students/:id" element={
            <ProtectedRoute allow="school"><StudentDetailPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/students/:id/payment" element={
            <ProtectedRoute allow="school"><RecordPaymentPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/overdue" element={
            <ProtectedRoute allow="school"><OverdueStudentsPage /></ProtectedRoute>
          } />
          <Route path="/school/history" element={
            <ProtectedRoute allow="school"><SchoolHistoryPage /></ProtectedRoute>
          } />
          <Route path="/school/employees" element={
            <ProtectedRoute allow="owner"><SchoolEmployeesPage /></ProtectedRoute>
          } />
          <Route path="/school/employees/add" element={
            <ProtectedRoute allow="owner"><SchoolEmployeeFormPage /></ProtectedRoute>
          } />
          <Route path="/school/employees/:id" element={
            <ProtectedRoute allow="owner"><SchoolEmployeeDetailPage /></ProtectedRoute>
          } />

          {/* ── SALON: owner + salon_employee ────────────── */}
          <Route path="/salon/income/write" element={
            <ProtectedRoute allow="salon"><WriteDailyIncomePage /></ProtectedRoute>
          } />
          <Route path="/salon/stock" element={
            <ProtectedRoute allow="salon"><StockListPage /></ProtectedRoute>
          } />
          <Route path="/salon/history" element={
            <ProtectedRoute allow="salon"><SalonHistoryPage /></ProtectedRoute>
          } />

          {/* ── EMPLOYEE HOME (all logged-in users) ───────── */}
          <Route path="/employee-home" element={
            <ProtectedRoute allow="all"><EmployeeHome /></ProtectedRoute>
          } />

          {/* Default redirect */}
          <Route path="*" element={
            <Navigate to={homeFor(profile)} replace />
          } />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default function Root() {
  return (
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  )
}
