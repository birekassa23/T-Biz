import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Calculator } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useAddStudent } from '../../hooks/useData'
import { Spinner } from '../../components/shared/Feedback'

// Course category → actual stored value mapping
type CourseCategory = 'computer' | 'music'
type MusicInstrument = 'keyboard' | 'guitar' | 'kirar'
type CourseValue = 'computer' | 'keyboard' | 'guitar' | 'kirar'

const DEFAULT_FEES: Record<CourseValue, number> = {
  computer: 500,
  keyboard: 600,
  guitar:   600,
  kirar:    600,
}

const DURATION_OPTIONS = [
  { value: 1,  label: '1 Month' },
  { value: 2,  label: '2 Months' },
  { value: 3,  label: '3 Months' },
  { value: 6,  label: '6 Months' },
  { value: 12, label: '1 Year (12 Months)' },
]

interface FormValues {
  full_name: string
  phone: string
  monthly_fee: number
  duration_months: number
  enrolled_date: string
  notes: string
}

export function RegisterStudentPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: string }>()
  const navigate = useNavigate()
  const addStudent = useAddStudent()

  // Course state — two-level
  const [category, setCategory] = useState<CourseCategory>(
    type === 'music' ? 'music' : 'computer'
  )
  const [instrument, setInstrument] = useState<MusicInstrument>('keyboard')

  const resolvedCourse: CourseValue =
    category === 'computer' ? 'computer' : instrument

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      monthly_fee:     DEFAULT_FEES[resolvedCourse],
      duration_months: 1,
      enrolled_date:   new Date().toISOString().split('T')[0],
    },
  })

  // Auto-set default fee when course changes
  const handleCategoryChange = (cat: CourseCategory) => {
    setCategory(cat)
    const course: CourseValue = cat === 'computer' ? 'computer' : instrument
    setValue('monthly_fee', DEFAULT_FEES[course])
  }

  const handleInstrumentChange = (ins: MusicInstrument) => {
    setInstrument(ins)
    setValue('monthly_fee', DEFAULT_FEES[ins])
  }

  // Live total fee = monthly_fee × duration_months
  const watchedFee      = useWatch({ control, name: 'monthly_fee' })
  const watchedDuration = useWatch({ control, name: 'duration_months' })
  const totalFee = (Number(watchedFee) || 0) * (Number(watchedDuration) || 1)

  const onSubmit = async (values: FormValues) => {
    try {
      await addStudent.mutateAsync({
        full_name:       values.full_name.trim(),
        phone:           values.phone || null,
        course:          resolvedCourse,
        duration_months: Number(values.duration_months),
        monthly_fee:     Number(values.monthly_fee),
        enrolled_date:   values.enrolled_date,
        notes:           values.notes || null,
        is_active:       true,
      })
      navigate(-1)
    } catch (err: any) {
      alert(err.message)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title">{t('registerStudent')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">

        {/* Full Name */}
        <div>
          <label className="label">{t('fullName')} *</label>
          <input
            className="input"
            placeholder="e.g. Abebe Kebede"
            {...register('full_name', { required: true })}
          />
          {errors.full_name && <p className="text-red-500 text-xs mt-1">{t('required')}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="label">{t('phone')}</label>
          <input
            className="input"
            type="tel"
            placeholder="e.g. 0911234567"
            {...register('phone')}
          />
        </div>

        {/* ── Course Category ── */}
        <div>
          <label className="label">{t('course')} *</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange('computer')}
              className={`py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all ${
                category === 'computer'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              🖥️ {t('basicComputer')}
            </button>
            <button
              type="button"
              onClick={() => handleCategoryChange('music')}
              className={`py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all ${
                category === 'music'
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              🎵 {t('musicSchool')}
            </button>
          </div>
        </div>

        {/* ── Music Instrument (only if Music selected) ── */}
        {category === 'music' && (
          <div>
            <label className="label">{t('instrument')} *</label>
            <div className="grid grid-cols-3 gap-2">
              {(['keyboard', 'guitar', 'kirar'] as MusicInstrument[]).map((ins) => (
                <button
                  key={ins}
                  type="button"
                  onClick={() => handleInstrumentChange(ins)}
                  className={`py-3 px-2 rounded-xl border-2 font-semibold text-sm transition-all flex flex-col items-center gap-1 ${
                    instrument === ins
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <span>{ins === 'keyboard' ? '🎹' : ins === 'guitar' ? '🎸' : '🪕'}</span>
                  <span className="capitalize">{t(ins)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Duration ── */}
        <div>
          <label className="label">{t('duration')} *</label>
          <select
            className="input"
            {...register('duration_months', { required: true, valueAsNumber: true })}
          >
            {DURATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Monthly Fee */}
        <div>
          <label className="label">{t('monthlyFee')} *</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">ETB</span>
            <input
              type="number"
              className="input pl-12"
              min={0}
              {...register('monthly_fee', { required: true, valueAsNumber: true })}
            />
          </div>
        </div>

        {/* Total Fee — computed live */}
        <div className="flex items-center gap-3 bg-teal-50 border border-teal-200 rounded-xl px-4 py-3">
          <Calculator size={20} className="text-teal-600 shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-teal-600 font-medium">{t('totalFee')}</p>
            <p className="text-lg font-black text-teal-800">
              ETB {totalFee.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-gray-400 text-right">
            {Number(watchedFee) || 0} × {Number(watchedDuration) || 1} {t('months')}
          </p>
        </div>

        {/* Enrolled Date */}
        <div>
          <label className="label">{t('enrolledDate')} *</label>
          <input
            type="date"
            className="input"
            {...register('enrolled_date', { required: true })}
          />
        </div>

        {/* Notes */}
        <div>
          <label className="label">{t('notes')}</label>
          <textarea
            className="input"
            rows={2}
            placeholder="Optional notes..."
            {...register('notes')}
          />
        </div>

        {/* Error */}
        {addStudent.error && (
          <p className="text-red-500 text-sm">{(addStudent.error as Error).message}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={addStudent.isPending}
            className="flex-1 btn-primary flex items-center justify-center"
          >
            {addStudent.isPending ? <Spinner className="w-5 h-5" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
