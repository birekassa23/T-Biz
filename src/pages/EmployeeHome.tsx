import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../stores'

// Employees don't get a "home" card page — redirect straight to their work
export function EmployeeHome() {
  const { profile } = useAuthStore()

  if (profile?.role === 'salon_employee') {
    return <Navigate to="/salon/income/write" replace />
  }

  if (profile?.role === 'school_employee') {
    return <Navigate to="/school/computer/students" replace />
  }

  // Owner should never land here — send to dashboard
  return <Navigate to="/dashboard" replace />
}
