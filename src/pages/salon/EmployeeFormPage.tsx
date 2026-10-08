import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { ArrowLeft } from 'lucide-react'
import { useEmployee, useAddEmployee, useUpdateEmployee } from '../../hooks/useData'
import { Spinner, LoadingScreen } from '../../components/shared/Feedback'

interface FormData {
  full_name: string
  phone: string
  hire_date: string
}

export function EmployeeFormPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const { data: employee, isLoading } = useEmployee(id ?? '')
  const addEmployee = useAddEmployee()
  const updateEmployee = useUpdateEmployee()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    defaultValues: { hire_date: new Date().toISOString().split('T')[0] }
  })

  useEffect(() => {
    if (employee) {
      reset({ full_name: employee.full_name, phone: employee.phone ?? '', hire_date: employee.hire_date })
    }
  }, [employee])

  const onSubmit = async (data: FormData) => {
    const payload = { ...data, phone: data.phone || null, is_active: true }
    if (isEdit) {
      await updateEmployee.mutateAsync({ id: id!, ...payload })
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
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>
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
            className="flex-1 min-h-[48px] bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Spinner className="w-5 h-5" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
