import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { ArrowLeft } from 'lucide-react'
import { useAddStudent } from '../../hooks/useData'
import { Spinner } from '../../components/shared/Feedback'
import type { CourseType, SchoolType } from '../../types'

const COMPUTER_COURSES: CourseType[] = ['computer']
const MUSIC_COURSES: CourseType[] = ['keyboard', 'guitar', 'kirar']

interface FormData {
  full_name: string
  phone: string
  course: CourseType
  monthly_fee: number
  enrolled_date: string
  notes: string
}

export function RegisterStudentPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: SchoolType }>()
  const navigate = useNavigate()
  const addStudent = useAddStudent()
  const courses = type === 'computer' ? COMPUTER_COURSES : MUSIC_COURSES

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    defaultValues: {
      course: courses[0],
      enrolled_date: new Date().toISOString().split('T')[0],
      monthly_fee: 500,
    }
  })

  const onSubmit = async (data: FormData) => {
    await addStudent.mutateAsync({
      ...data,
      monthly_fee: Number(data.monthly_fee),
      is_active: true,
      phone: data.phone || null,
      notes: data.notes || null,
    })
    navigate(-1)
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title">{t('registerStudent')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        <div>
          <label className="label">{t('fullName')} *</label>
          <input className="input" {...register('full_name', { required: true })} />
          {errors.full_name && <p className="text-red-500 text-xs mt-1">Required</p>}
        </div>

        <div>
          <label className="label">{t('phone')}</label>
          <input className="input" type="tel" {...register('phone')} />
        </div>

        <div>
          <label className="label">{t('course')} *</label>
          <select className="input" {...register('course', { required: true })}>
            {courses.map((c) => (
              <option key={c} value={c}>{t(c)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">{t('monthlyFee')} (ETB) *</label>
          <input
            className="input"
            type="number"
            min={0}
            {...register('monthly_fee', { required: true, min: 0 })}
          />
        </div>

        <div>
          <label className="label">{t('enrolledDate')} *</label>
          <input className="input" type="date" {...register('enrolled_date', { required: true })} />
        </div>

        <div>
          <label className="label">{t('notes')}</label>
          <textarea className="input" rows={2} {...register('notes')} />
        </div>

        {addStudent.error && (
          <p className="text-red-600 text-sm">{(addStudent.error as Error).message}</p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            {t('cancel')}
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
            {isSubmitting ? <Spinner className="w-4 h-4" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
