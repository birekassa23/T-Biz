import { useState, useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { supabase } from './lib/supabase'
import './lib/i18n'
import { useAuthStore, useThemeStore, useAccessibilityStore } from './stores'
import { Navbar } from './components/shared/Navbar'
import { LoadingScreen } from './components/shared/Feedback'
import type { Profile } from './types'

// Lazy-loaded route pages for optimized chunking
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const OwnerDashboard = lazy(() => import('./pages/OwnerDashboard').then((m) => ({ default: m.OwnerDashboard })))
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const EmployeeHome = lazy(() => import('./pages/EmployeeHome').then((m) => ({ default: m.EmployeeHome })))
const StudentListPage = lazy(() => import('./pages/school/StudentListPage').then((m) => ({ default: m.StudentListPage })))
const RegisterStudentPage = lazy(() => import('./pages/school/RegisterStudentPage').then((m) => ({ default: m.RegisterStudentPage })))
const StudentDetailPage = lazy(() => import('./pages/school/StudentDetailPage').then((m) => ({ default: m.StudentDetailPage })))
const OverdueStudentsPage = lazy(() => import('./pages/school/OverdueStudentsPage').then((m) => ({ default: m.OverdueStudentsPage })))
const RecordPaymentPage = lazy(() => import('./pages/school/RecordPaymentPage').then((m) => ({ default: m.RecordPaymentPage })))
const SchoolHistoryPage = lazy(() => import('./pages/school/SchoolHistoryPage').then((m) => ({ default: m.SchoolHistoryPage })))
const SchoolEmployeesPage = lazy(() => import('./pages/school/SchoolEmployeesPage').then((m) => ({ default: m.SchoolEmployeesPage })))
const SchoolEmployeeFormPage = lazy(() => import('./pages/school/SchoolEmployeeFormPage').then((m) => ({ default: m.SchoolEmployeeFormPage })))
const SchoolEmployeeDetailPage = lazy(() => import('./pages/school/SchoolEmployeeDetailPage').then((m) => ({ default: m.SchoolEmployeeDetailPage })))
const SchoolStockListPage = lazy(() => import('./pages/school/SchoolStockListPage').then((m) => ({ default: m.SchoolStockListPage })))
const SchoolStockFormPage = lazy(() => import('./pages/school/SchoolStockFormPage').then((m) => ({ default: m.SchoolStockFormPage })))
const EmployeeListPage = lazy(() => import('./pages/salon/EmployeeListPage').then((m) => ({ default: m.EmployeeListPage })))
const EmployeeFormPage = lazy(() => import('./pages/salon/EmployeeFormPage').then((m) => ({ default: m.EmployeeFormPage })))
const EmployeeDetailPage = lazy(() => import('./pages/salon/EmployeeDetailPage').then((m) => ({ default: m.EmployeeDetailPage })))
const IncomeReportPage = lazy(() => import('./pages/salon/IncomeReportPage').then((m) => ({ default: m.IncomeReportPage })))
const WriteDailyIncomePage = lazy(() => import('./pages/salon/WriteDailyIncomePage').then((m) => ({ default: m.WriteDailyIncomePage })))
const StockListPage = lazy(() => import('./pages/salon/StockListPage').then((m) => ({ default: m.StockListPage })))
const StockFormPage = lazy(() => import('./pages/salon/StockFormPage').then((m) => ({ default: m.StockFormPage })))
const SalonHistoryPage = lazy(() => import('./pages/salon/SalonHistoryPage').then((m) => ({ default: m.SalonHistoryPage })))
const SchoolHubPage = lazy(() => import('./pages/school/SchoolHubPage').then((m) => ({ default: m.SchoolHubPage })))
const SalonHubPage = lazy(() => import('./pages/salon/SalonHubPage').then((m) => ({ default: m.SalonHubPage })))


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

function PageContainer({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  if (location.pathname === '/login') {
    return <main className="w-full min-h-screen">{children}</main>
  }
  return (
    <main className="w-full max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 min-h-[calc(100vh-3.5rem)] dark:bg-gray-900 transition-colors pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))]">
      {children}
    </main>
  )
}

// Role-aware protected route
function ProtectedRoute({
  children,
  allow,
}: {
  children: React.ReactNode
  // 'all' = any logged-in user, 'owner' = owner only,
  // 'school' = owner | school_employee | salon_employee with can_manage_school = true
  // 'salon' = owner | salon_employee,
  // 'salon_stock_manage' = owner | salon_employee with can_manage_stock = true
  // 'school_stock_manage' = owner | school_employee | salon_employee with can_manage_stock or can_manage_school
  allow: 'all' | 'owner' | 'school' | 'salon' | 'salon_stock_manage' | 'school_stock_manage'
}) {
  const { profile } = useAuthStore()
  if (!profile) return <Navigate to="/login" replace />

  const role = profile.role
  const allowed =
    allow === 'all'   ? true :
    allow === 'owner' ? role === 'owner' :
    allow === 'school'? role === 'owner' || role === 'school_employee' || (role === 'salon_employee' && !!profile.can_manage_school) :
    allow === 'salon' ? role === 'owner' || role === 'salon_employee' :
    allow === 'salon_stock_manage' ? role === 'owner' || (role === 'salon_employee' && !!profile.can_manage_stock) :
    allow === 'school_stock_manage' ? role === 'owner' || role === 'school_employee' || (role === 'salon_employee' && (!!profile.can_manage_school || !!profile.can_manage_stock)) :
    false

  if (!allowed) return <Navigate to={homeFor(profile)} replace />
  return <>{children}</>
}

function App() {
  const { profile } = useAuthStore()
  const { theme } = useThemeStore()
  const { textSize, highContrast, boldText } = useAccessibilityStore()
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

  // Sync text size, high contrast & bold text mode → <html class="text-scale-* owner-high-contrast app-bold-text">
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('text-scale-normal', 'text-scale-large', 'text-scale-extra-large')
    if (textSize === 'extra-large') {
      root.classList.add('text-scale-extra-large')
    } else if (textSize === 'large') {
      root.classList.add('text-scale-large')
    } else {
      root.classList.add('text-scale-normal')
    }

    if (highContrast) {
      root.classList.add('owner-high-contrast')
    } else {
      root.classList.remove('owner-high-contrast')
    }

    if (boldText) {
      root.classList.add('app-bold-text')
    } else {
      root.classList.remove('app-bold-text')
    }
  }, [textSize, highContrast, boldText])



  useEffect(() => {
    let mounted = true

    const syncProfileFromSession = async (userId?: string | null) => {
      if (!userId) {
        if (mounted) useAuthStore.getState().setProfile(null)
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (!mounted) return
      if (error || !data) {
        if (error) console.warn('Could not refresh profile:', error.message)
        return
      }

      // Enforce active employee status on session restore
      if (data.role === 'school_employee' && data.school_employee_id) {
        const { data: emp } = await supabase
          .from('school_employees')
          .select('is_active')
          .eq('id', data.school_employee_id)
          .maybeSingle()
        if (emp && !emp.is_active) {
          await supabase.auth.signOut()
          useAuthStore.getState().setProfile(null)
          return
        }
      } else if (data.role === 'salon_employee' && data.employee_id) {
        const { data: emp } = await supabase
          .from('employees')
          .select('is_active')
          .eq('id', data.employee_id)
          .maybeSingle()
        if (emp && !emp.is_active) {
          await supabase.auth.signOut()
          useAuthStore.getState().setProfile(null)
          return
        }
      }

      useAuthStore.getState().setProfile(data as Profile)
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      await syncProfileFromSession(session?.user?.id)
      if (mounted) setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || !session?.user) {
          useAuthStore.getState().setProfile(null)
        } else if (
          event === 'SIGNED_IN' ||
          event === 'TOKEN_REFRESHED' ||
          event === 'USER_UPDATED'
        ) {
          await syncProfileFromSession(session.user.id)
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) return <LoadingScreen />

  return (
    <BrowserRouter>
      <AppLayout />
      <PageContainer>
        <Suspense fallback={<LoadingScreen />}>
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
          <Route path="/school" element={
            <ProtectedRoute allow="school"><SchoolHubPage /></ProtectedRoute>
          } />
          <Route path="/salon" element={
            <ProtectedRoute allow="owner"><SalonHubPage /></ProtectedRoute>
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
            <ProtectedRoute allow="salon_stock_manage"><StockFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/stock/:id/edit" element={
            <ProtectedRoute allow="salon_stock_manage"><StockFormPage /></ProtectedRoute>
          } />

          {/* ── SCHOOL: owner + school_employee + authorized salon_employee ── */}
          <Route path="/school/students" element={
            <ProtectedRoute allow="school"><StudentListPage /></ProtectedRoute>
          } />
          <Route path="/school/students/register" element={
            <ProtectedRoute allow="school"><RegisterStudentPage /></ProtectedRoute>
          } />
          <Route path="/school/students/:id" element={
            <ProtectedRoute allow="school"><StudentDetailPage /></ProtectedRoute>
          } />
          <Route path="/school/students/:id/payment" element={
            <ProtectedRoute allow="school"><RecordPaymentPage /></ProtectedRoute>
          } />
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
            <ProtectedRoute allow="school"><SchoolEmployeesPage /></ProtectedRoute>
          } />
          <Route path="/school/employees/add" element={
            <ProtectedRoute allow="owner"><SchoolEmployeeFormPage /></ProtectedRoute>
          } />
          <Route path="/school/employees/:id" element={
            <ProtectedRoute allow="school"><SchoolEmployeeDetailPage /></ProtectedRoute>
          } />
          <Route path="/school/stock" element={
            <ProtectedRoute allow="school"><SchoolStockListPage /></ProtectedRoute>
          } />
          <Route path="/school/stock/add" element={
            <ProtectedRoute allow="school_stock_manage"><SchoolStockFormPage /></ProtectedRoute>
          } />
          <Route path="/school/stock/:id/edit" element={
            <ProtectedRoute allow="school_stock_manage"><SchoolStockFormPage /></ProtectedRoute>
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

          {/* ── SETTINGS (all logged-in users) ───────────── */}
          <Route path="/settings" element={
            <ProtectedRoute allow="all"><SettingsPage /></ProtectedRoute>
          } />


          {/* Default redirect */}
          <Route path="*" element={
            <Navigate to={homeFor(profile)} replace />
          } />
        </Routes>
        </Suspense>
      </PageContainer>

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
