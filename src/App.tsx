import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { supabase } from './lib/supabase'
import './lib/i18n'
import { useAuthStore, useThemeStore, useAccessibilityStore } from './stores'
import { Navbar } from './components/shared/Navbar'
import { LoadingScreen } from './components/shared/Feedback'
import type { Profile } from './types'

// Pages
import { LoginPage } from './pages/LoginPage'
import { OwnerDashboard } from './pages/OwnerDashboard'
import { SettingsPage } from './pages/SettingsPage'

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
import { SchoolStockListPage } from './pages/school/SchoolStockListPage'
import { SchoolStockFormPage } from './pages/school/SchoolStockFormPage'
import { EmployeeListPage } from './pages/salon/EmployeeListPage'
import { EmployeeFormPage } from './pages/salon/EmployeeFormPage'
import { EmployeeDetailPage } from './pages/salon/EmployeeDetailPage'
import { IncomeReportPage } from './pages/salon/IncomeReportPage'
import { WriteDailyIncomePage } from './pages/salon/WriteDailyIncomePage'
import { StockListPage } from './pages/salon/StockListPage'
import { StockFormPage } from './pages/salon/StockFormPage'
import { SalonHistoryPage } from './pages/salon/SalonHistoryPage'
import { SchoolHubPage } from './pages/school/SchoolHubPage'
import { SalonHubPage } from './pages/salon/SalonHubPage'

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
  const { profile, setProfile } = useAuthStore()
  const { theme } = useThemeStore()
  const { textSize, highContrast } = useAccessibilityStore()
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

  // Sync text size & high contrast → <html class="text-scale-* owner-high-contrast">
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
  }, [textSize, highContrast])


  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user && !profile) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle()
        if (data) {
          const localSchool = localStorage.getItem(`tbiz_school_access_${data.id}`)
          if (localSchool !== null) {
            data.can_manage_school = localSchool === 'true'
          }
          setProfile(data)
        }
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
          if (data) {
            const localSchool = localStorage.getItem(`tbiz_school_access_${data.id}`)
            if (localSchool !== null) {
              data.can_manage_school = localSchool === 'true'
            }
            setProfile(data)
          }
        }
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <LoadingScreen />

  return (
    <BrowserRouter>
      <AppLayout />
      <PageContainer>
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
