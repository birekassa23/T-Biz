import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ArrowLeft } from 'lucide-react'
import { useAddSchoolEmployee } from '../../hooks/useData'
import { Spinner } from '../../components/shared/Feedback'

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
    defaultValues: { hire_date: new Date().toISOString().slice(0, 10) },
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
    <div className="max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title">Add School Employee</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        {/* Full Name */}
        <div>
          <label className="label">Full Name *</label>
          <input
            {...register('full_name', { required: 'Name is required' })}
            className="input"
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
            className="input"
            placeholder="09xxxxxxxx"
            type="tel"
          />
        </div>

        {/* Subject */}
        <div>
          <label className="label">Subject / Department</label>
          <select {...register('subject')} className="input">
            <option value="">— Select subject —</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Hire Date */}
        <div>
          <label className="label">Hire Date</label>
          <input {...register('hire_date')} className="input" type="date" />
        </div>

        {/* Notes */}
        <div>
          <label className="label">
            Notes <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            {...register('notes')}
            className="input"
            rows={3}
            placeholder="Any additional info..."
          />
        </div>

        {/* Error */}
        {addEmployee.isError && (
          <p className="text-red-500 text-sm text-center">
            {(addEmployee.error as Error).message}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={addEmployee.isPending}
            className="flex-1 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {addEmployee.isPending ? <Spinner className="w-4 h-4" /> : null}
            {addEmployee.isPending ? 'Saving...' : 'Add Employee'}
          </button>
        </div>
      </form>
    </div>
  )
}
