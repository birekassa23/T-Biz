import { useAuthStore } from '../stores'
import { SchoolDashboard } from './school/SchoolDashboard'
import { SalonDashboard } from './salon/SalonDashboard'
import { Navigate } from 'react-router-dom'

export function EmployeeHome() {
  const { profile } = useAuthStore()

  if (profile?.role === 'school_employee') return <SchoolDashboard />
  if (profile?.role === 'salon_employee')  return <SalonDashboard />

  // Owner should never land here — send to dashboard
  return <Navigate to="/dashboard" replace />
}
