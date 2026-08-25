import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { supabase } from './lib/supabase'
import './lib/i18n'
import { useAuthStore } from './stores'
import { Navbar } from './components/shared/Navbar'
import { LoadingScreen } from './components/shared/Feedback'

// Pages
import { LoginPage } from './pages/LoginPage'
import { OwnerDashboard } from './pages/OwnerDashboard'
import { EmployeeHome } from './pages/EmployeeHome'
import { StudentListPage } from './pages/school/StudentListPage'
import { RegisterStudentPage } from './pages/school/RegisterStudentPage'
import { StudentDetailPage } from './pages/school/StudentDetailPage'
import { OverdueStudentsPage } from './pages/school/OverdueStudentsPage'
import { RecordPaymentPage } from './pages/school/RecordPaymentPage'
import { EmployeeListPage } from './pages/salon/EmployeeListPage'
import { EmployeeFormPage } from './pages/salon/EmployeeFormPage'
import { EmployeeDetailPage } from './pages/salon/EmployeeDetailPage'
import { IncomeReportPage } from './pages/salon/IncomeReportPage'
import { WriteDailyIncomePage } from './pages/salon/WriteDailyIncomePage'
import { StockListPage } from './pages/salon/StockListPage'
import { StockFormPage } from './pages/salon/StockFormPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

function AppLayout() {
  const { profile } = useAuthStore()
  const location = useLocation()
  const isLoginPage = location.pathname === '/login'

  if (isLoginPage) return null
  if (!profile) return null
  return <Navbar />
}

function ProtectedRoute({ children, ownerOnly = false }: {
  children: React.ReactNode
  ownerOnly?: boolean
}) {
  const { profile } = useAuthStore()
  if (!profile) return <Navigate to="/login" replace />
  if (ownerOnly && profile.role !== 'owner') return <Navigate to="/employee-home" replace />
  return <>{children}</>
}

function App() {
  const { profile, setProfile } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Restore session on load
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

    // Listen for auth changes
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
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/login" element={
            profile
              ? <Navigate to={profile.role === 'owner' ? '/dashboard' : '/employee-home'} replace />
              : <LoginPage />
          } />

          {/* Owner routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute ownerOnly><OwnerDashboard /></ProtectedRoute>
          } />
          <Route path="/school/:type/students" element={
            <ProtectedRoute ownerOnly><StudentListPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/students/register" element={
            <ProtectedRoute ownerOnly><RegisterStudentPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/students/:id" element={
            <ProtectedRoute ownerOnly><StudentDetailPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/students/:id/payment" element={
            <ProtectedRoute ownerOnly><RecordPaymentPage /></ProtectedRoute>
          } />
          <Route path="/school/:type/overdue" element={
            <ProtectedRoute ownerOnly><OverdueStudentsPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees" element={
            <ProtectedRoute ownerOnly><EmployeeListPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees/add" element={
            <ProtectedRoute ownerOnly><EmployeeFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees/:id/edit" element={
            <ProtectedRoute ownerOnly><EmployeeFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/employees/:id" element={
            <ProtectedRoute ownerOnly><EmployeeDetailPage /></ProtectedRoute>
          } />
          <Route path="/salon/income" element={
            <ProtectedRoute ownerOnly><IncomeReportPage /></ProtectedRoute>
          } />
          <Route path="/salon/stock/add" element={
            <ProtectedRoute ownerOnly><StockFormPage /></ProtectedRoute>
          } />
          <Route path="/salon/stock/:id/edit" element={
            <ProtectedRoute ownerOnly><StockFormPage /></ProtectedRoute>
          } />

          {/* Shared routes (owner + employee) */}
          <Route path="/employee-home" element={
            <ProtectedRoute><EmployeeHome /></ProtectedRoute>
          } />
          <Route path="/salon/income/write" element={
            <ProtectedRoute><WriteDailyIncomePage /></ProtectedRoute>
          } />
          <Route path="/salon/stock" element={
            <ProtectedRoute><StockListPage /></ProtectedRoute>
          } />

          {/* Default redirect */}
          <Route path="*" element={
            <Navigate to={profile
              ? (profile.role === 'owner' ? '/dashboard' : '/employee-home')
              : '/login'
            } replace />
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
