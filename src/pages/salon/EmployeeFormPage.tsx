import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Package, GraduationCap } from 'lucide-react'
import {
  useEmployee,
  useAddEmployee,
  useUpdateEmployee,
  useEmployeeProfile,
  useToggleStockAccess,
  useToggleSchoolAccess,
} from '../../hooks/useData'
import { Spinner, LoadingScreen } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { getLocalTodayStr } from '../../lib/date'

interface FormData {
  full_name: string
  phone: string
  hire_date: string
  can_manage_stock?: boolean
  can_manage_school?: boolean
}

export function EmployeeFormPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const { data: employee, isLoading } = useEmployee(id ?? '')
  const { data: linkedProfile } = useEmployeeProfile(id)
  const addEmployee = useAddEmployee()
  const updateEmployee = useUpdateEmployee()
  const toggleStockAccess = useToggleStockAccess()
  const toggleSchoolAccess = useToggleSchoolAccess()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    defaultValues: {
      hire_date: getLocalTodayStr(),
      can_manage_stock: false,
      can_manage_school: false,
    }
  })

  useEffect(() => {
    if (employee) {
      reset({
        full_name: employee.full_name,
        phone: employee.phone ?? '',
        hire_date: employee.hire_date,
        can_manage_stock: linkedProfile?.can_manage_stock ?? false,
        can_manage_school: linkedProfile?.can_manage_school ?? false,
      })
    }
  }, [employee, linkedProfile])

  const onSubmit = async (data: FormData) => {
    const payload = {
      full_name: data.full_name,
      phone: data.phone || null,
      hire_date: data.hire_date,
      is_active: true,
    }
    if (isEdit) {
      await updateEmployee.mutateAsync({ id: id!, ...payload })
      if (linkedProfile) {
        if (data.can_manage_stock !== undefined && data.can_manage_stock !== linkedProfile.can_manage_stock) {
          await toggleStockAccess.mutateAsync({
            profileId: linkedProfile.id,
            canManageStock: data.can_manage_stock,
          })
        }
        if (data.can_manage_school !== undefined && data.can_manage_school !== linkedProfile.can_manage_school) {
          await toggleSchoolAccess.mutateAsync({
            profileId: linkedProfile.id,
            canManageSchool: data.can_manage_school,
          })
        }
      }
    } else {
      const result = await addEmployee.mutateAsync(payload)
      if (result) {
        alert(
          `Employee created!\n\nTo give them app login:\n1. Go to Supabase → Authentication → Users → Invite User\n2. Set role = "salon_employee"\n3. Link employee_id = ${result.id}`
        )
      }
    }
    navigate('/salon/employees')
  }

  if (isEdit && isLoading) return <LoadingScreen />

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-8">
      <div className="flex items-center gap-3">
        <BackButton
          ownerTarget="/salon/employees"
          salonEmployeeTarget="/salon/employees"
          fallback="/salon/employees"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
        />
        <h1 className="page-title truncate">{isEdit ? t('edit') : t('addEmployee')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-4 sm:p-6">
        <div>
          <label className="label">{t('fullName')} *</label>
          <input className="input min-h-[44px]" {...register('full_name', { required: true })} />
          {errors.full_name && <p className="text-red-500 text-xs mt-1">Required</p>}
        </div>

        <div>
          <label className="label">{t('phone')}</label>
          <input className="input min-h-[44px]" type="tel" {...register('phone')} />
        </div>

        <div>
          <label className="label">{t('hireDate')} *</label>
          <input className="input min-h-[44px]" type="date" {...register('hire_date', { required: true })} />
        </div>

        {isEdit && linkedProfile && (
          <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
            <label className="flex items-start gap-3 p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 cursor-pointer hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors">
              <input
                type="checkbox"
                {...register('can_manage_stock')}
                className="mt-1 w-5 h-5 rounded text-purple-600 focus:ring-purple-500 border-gray-300"
              />
              <div className="space-y-0.5 min-w-0">
                <span className="font-bold text-gray-800 dark:text-gray-100 text-sm flex items-center gap-1.5">
                  <Package size={15} className="text-purple-600 dark:text-purple-400" />
                  <span>{t('stockManagementAccess')}</span>
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('stockAccessDesc')}
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors">
              <input
                type="checkbox"
                {...register('can_manage_school')}
                className="mt-1 w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <div className="space-y-0.5 min-w-0">
                <span className="font-bold text-gray-800 dark:text-gray-100 text-sm flex items-center gap-1.5">
                  <GraduationCap size={15} className="text-blue-600 dark:text-blue-400" />
                  <span>{t('schoolManagementAccess')}</span>
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('schoolAccessDesc')}
                </p>
              </div>
            </label>
          </div>
        )}

        {(addEmployee.error || updateEmployee.error) && (
          <p className="text-red-600 text-sm">
            {((addEmployee.error || updateEmployee.error) as Error).message}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 min-h-[48px]">
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex-1 min-h-[48px] bg-pink-600 hover:bg-pink-700 active:bg-pink-800 dark:bg-pink-600 dark:hover:bg-pink-700"
          >
            {isSubmitting ? <Spinner className="w-5 h-5" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
