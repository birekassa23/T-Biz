import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAddSchoolEmployee } from '../../hooks/useData'
import { Spinner } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { getLocalTodayStr } from '../../lib/date'

const SUBJECTS = ['Computer', 'Keyboard', 'Guitar', 'Kirar', 'All Subjects']

interface FormData {
  full_name: string
  phone: string
  subject: string
  hire_date: string
  notes: string
}

export function SchoolEmployeeFormPage() {
  const navigate = useNavigate()
  const addEmployee = useAddSchoolEmployee()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { hire_date: getLocalTodayStr() },
  })

  const onSubmit = async (data: FormData) => {
    await addEmployee.mutateAsync({
      full_name: data.full_name,
      phone: data.phone || null,
      subject: data.subject || null,
      hire_date: data.hire_date,
      notes: data.notes || null,
      is_active: true,
    })
    navigate('/school/employees')
  }

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <BackButton
          ownerTarget="/school/employees"
          schoolEmployeeTarget="/school/employees"
          fallback="/school/employees"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
        />
        <h1 className="page-title truncate">Add School Employee</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-4 sm:p-6">
        {/* Full Name */}
        <div>
          <label className="label">Full Name *</label>
          <input
            {...register('full_name', { required: 'Name is required' })}
            className="input min-h-[44px]"
            placeholder="e.g. Tigist Alemu"
            autoFocus
          />
          {errors.full_name && (
            <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="label">
            Phone <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            {...register('phone')}
            className="input min-h-[44px]"
            placeholder="09xxxxxxxx"
            type="tel"
          />
        </div>

        {/* Subject */}
        <div>
          <label className="label">Subject / Department</label>
          <select {...register('subject')} className="input min-h-[44px]">
            <option value="">— Select subject —</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Hire Date */}
        <div>
          <label className="label">Hire Date</label>
          <input {...register('hire_date')} className="input min-h-[44px]" type="date" />
        </div>

        {/* Notes */}
        <div>
          <label className="label">
            Notes <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            {...register('notes')}
            className="input min-h-[80px]"
            rows={3}
            placeholder="Any additional info..."
          />
        </div>

        {/* Error */}
        {addEmployee.isError && (
          <p role="alert" aria-live="assertive" className="text-red-500 text-sm text-center">
            {(addEmployee.error as Error).message}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1 min-h-[48px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={addEmployee.isPending}
            className="btn-primary flex-1 min-h-[48px] bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            {addEmployee.isPending ? <Spinner className="w-5 h-5" /> : null}
            {addEmployee.isPending ? 'Saving...' : 'Add Employee'}
          </button>
        </div>
      </form>
    </div>
  )
}
