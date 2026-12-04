import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Calculator, Monitor, Piano, Guitar, Music } from 'lucide-react'
import { KirarIcon } from '../../components/icons/CourseIcons'
import { useForm, useWatch } from 'react-hook-form'
import { useAddStudent } from '../../hooks/useData'
import { Spinner } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { getLocalTodayStr } from '../../lib/date'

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
      enrolled_date:   getLocalTodayStr(),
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

  const [submitError, setSubmitError] = useState<string | null>(null)

  // Live total fee = monthly_fee × duration_months
  const watchedFee      = useWatch({ control, name: 'monthly_fee' })
  const watchedDuration = useWatch({ control, name: 'duration_months' })
  const totalFee = (Number(watchedFee) || 0) * (Number(watchedDuration) || 1)

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null)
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
      setSubmitError(err?.message || 'Failed to register student. Please check database permissions.')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-3 mb-2">
        <BackButton
          ownerTarget={`/school/${type || 'computer'}/students`}
          schoolEmployeeTarget="/employee-home"
          fallback={`/school/${type || 'computer'}/students`}
        />
        <h1 className="page-title text-lg sm:text-xl">{t('registerStudent')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-4 sm:p-6">
        {submitError && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium"
          >
            {submitError}
          </div>
        )}


        {/* Full Name */}
        <div>
          <label className="label">{t('fullName')} *</label>
          <input
            className="input min-h-[44px]"
            placeholder="e.g. Abebe Kebede"
            {...register('full_name', { required: true })}
          />
          {errors.full_name && <p className="text-red-500 text-xs mt-1">{t('required')}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="label">{t('phone')}</label>
          <input
            className="input min-h-[44px]"
            type="tel"
            placeholder="e.g. 0911234567"
            {...register('phone')}
          />
        </div>

        {/* ── Course Category ── */}
        <div>
          <label className="label">{t('course')} *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleCategoryChange('computer')}
              className={`min-h-[48px] py-3 px-4 rounded-xl border-2 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
                category === 'computer'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'
              }`}
            >
              <Monitor size={18} className="text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{t('basicComputer')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleCategoryChange('music')}
              className={`min-h-[48px] py-3 px-4 rounded-xl border-2 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
                category === 'music'
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'
              }`}
            >
              <Music size={18} className="text-purple-600 dark:text-purple-400 shrink-0" />
              <span>{t('musicSchool')}</span>
            </button>
          </div>
        </div>

        {/* ── Music Instrument (only if Music selected) ── */}
        {category === 'music' && (
          <div>
            <label className="label">{t('instrument')} *</label>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {(['keyboard', 'guitar', 'kirar'] as MusicInstrument[]).map((ins) => (
                <button
                  key={ins}
                  type="button"
                  onClick={() => handleInstrumentChange(ins)}
                  className={`min-h-[58px] py-2 px-1.5 rounded-xl border-2 font-semibold text-xs transition-all flex flex-col items-center justify-center gap-1.5 ${
                    instrument === ins
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'
                  }`}
                >
                  {ins === 'keyboard' && <Piano size={18} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                  {ins === 'guitar' && <Guitar size={18} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                  {ins === 'kirar' && <KirarIcon size={18} className="text-purple-600 dark:text-purple-400 shrink-0" />}
                  <span className="capitalize truncate max-w-full">{t(ins)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Duration ── */}
        <div>
          <label className="label">{t('duration')} *</label>
          <select
            className="input min-h-[44px]"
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
              className="input pl-12 min-h-[44px]"
              min={0}
              {...register('monthly_fee', { required: true, valueAsNumber: true })}
            />
          </div>
        </div>

        {/* Total Fee — computed live */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-3">
          <div className="flex items-center gap-3">
            <Calculator size={22} className="text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{t('totalFee')}</p>
              <p className="text-xl font-black text-blue-800 dark:text-blue-200">
                ETB {totalFee.toLocaleString()}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 sm:text-right">
            {Number(watchedFee) || 0} × {Number(watchedDuration) || 1} {t('months')}
          </p>
        </div>

        {/* Enrolled Date */}
        <div>
          <label className="label">{t('enrolledDate')} *</label>
          <input
            type="date"
            className="input min-h-[44px]"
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
          <p role="alert" aria-live="assertive" className="text-red-500 text-sm">{(addStudent.error as Error).message}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1 min-h-[44px]"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={addStudent.isPending}
            className="btn-primary bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white flex-1 min-h-[44px]"
          >
            {addStudent.isPending ? <Spinner className="w-5 h-5" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
