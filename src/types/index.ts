// All TypeScript types for T-Biz

export interface Profile {
  id: string
  full_name: string
  role: 'owner' | 'salon_employee' | 'school_employee'
  employee_id: string | null         // links to public.employees (salon)
  school_employee_id: string | null  // links to public.school_employees
  can_manage_stock?: boolean
  can_manage_school?: boolean
}

export interface Student {
  id: string
  full_name: string
  phone: string | null
  course: 'computer' | 'keyboard' | 'guitar' | 'kirar'
  duration_months: number
  monthly_fee: number
  enrolled_date: string
  is_active: boolean
  notes: string | null
  updated_at: string | null
  updated_by: string | null
  created_by?: string | null
  created_at: string
}

export interface Payment {
  id: string
  student_id: string
  amount: number
  payment_date: string
  month_paid_for: string
  notes: string | null
  created_by?: string | null
  created_at: string
}

export interface Employee {
  id: string
  full_name: string
  phone: string | null
  hire_date: string
  is_active: boolean
  can_manage_stock?: boolean
  can_manage_school?: boolean
  created_at: string
}

export interface SchoolEmployee {
  id: string
  full_name: string
  phone: string | null
  subject: string | null   // Computer | Keyboard | Guitar | Kirar | All
  hire_date: string
  is_active: boolean
  notes: string | null
  created_at: string
}

export interface DailyIncome {
  id: string
  employee_id: string
  date: string
  amount: number
  notes: string | null
  created_at: string
}

export interface StockItem {
  id: string
  name: string
  quantity: number
  unit: string
  low_stock_threshold: number
  updated_at: string
  created_at: string
}

export interface StockUsage {
  id: string
  daily_income_id: string | null
  stock_item_id: string
  quantity_used: number
  created_at: string
}

export interface StockTransaction {
  id: string
  stock_item_id: string
  quantity_added: number
  notes: string | null
  created_by: string | null
  created_at: string
}

export interface OverdueStudent extends Student {
  last_payment_date?: string | null
  days_overdue?: number | null
}

export type CourseType = 'computer' | 'keyboard' | 'guitar' | 'kirar'
export type SchoolType = 'computer' | 'music'

export type SchoolStockCategory = 'computer' | 'music' | 'general'

export interface SchoolStockItem extends StockItem {
  displayName: string
  category: SchoolStockCategory
}

