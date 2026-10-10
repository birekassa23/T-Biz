import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Monitor, Music, School, Sparkles } from 'lucide-react'
import { useSchoolStockItem, useAddSchoolStock, useUpdateSchoolStock } from '../../hooks/useData'
import { Spinner, LoadingScreen } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import type { SchoolStockCategory } from '../../types'

const UNITS = ['pcs', 'sets', 'reams', 'packs', 'boxes', 'meters', 'bottle']

const QUICK_SUGGESTIONS: Record<SchoolStockCategory, string[]> = {
  computer: [
    'USB Optical Mouse',
    'Desktop USB Keyboard',
    'Power Cable (PC/Monitor)',
    'HDMI / VGA Display Cable',
    'Ethernet Patch Cable',
    'USB Flash Drive (32GB)',
  ],
  music: [
    'Acoustic Guitar Strings (Set)',
    'Kirar Strings (Full Pack)',
    'Keyboard Power Adapter (12V)',
    '6.35mm Audio Cable (3m)',
    'Guitar Picks (Plectrums)',
    'Headphones (3.5mm Jack)',
  ],
  general: [
    'A4 Printing Paper (Ream)',
    'Student Certificates (Gold Border)',
    'Whiteboard Markers (Pack)',
    'Ballpoint Pens (Blue/Black)',
    'Stapler Pins & Clips',
  ],
}

interface FormData {
  displayName: string
  category: SchoolStockCategory
  quantity: number
  unit: string
  low_stock_threshold: number
}

export function SchoolStockFormPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id?: string }>()
  const [searchParams] = useSearchParams()
  const initialName = searchParams.get('name')
  const initialCat = searchParams.get('category') as SchoolStockCategory | null
  const navigate = useNavigate()
  const isEdit = !!id

  const { data: existing, isLoading } = useSchoolStockItem(id ?? '')
  const addStock = useAddSchoolStock()
  const updateStock = useUpdateSchoolStock()

  const [selectedCat, setSelectedCat] = useState<SchoolStockCategory>(
    initialCat && ['computer', 'music', 'general'].includes(initialCat) ? initialCat : 'computer'
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      displayName: initialName || '',
      category: initialCat && ['computer', 'music', 'general'].includes(initialCat) ? initialCat : 'computer',
      unit: 'pcs',
      quantity: 1,
      low_stock_threshold: 3,
    },
  })

  useEffect(() => {
    if (existing) {
      setSelectedCat(existing.category)
      reset({
        displayName: existing.displayName,
        category: existing.category,
        quantity: existing.quantity,
        unit: existing.unit,
        low_stock_threshold: existing.low_stock_threshold,
      })
    } else if (!isEdit) {
      if (initialName) {
        setValue('displayName', initialName, { shouldValidate: true })
      }
      if (initialCat && ['computer', 'music', 'general'].includes(initialCat)) {
        setSelectedCat(initialCat)
        setValue('category', initialCat)
      }
    }
  }, [existing, isEdit, initialName, initialCat, reset, setValue])

  const handleCategoryChange = (cat: SchoolStockCategory) => {
    setSelectedCat(cat)
    setValue('category', cat)
  }

  const handleQuickSuggestion = (name: string) => {
    setValue('displayName', name, { shouldValidate: true })
  }

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        displayName: data.displayName.trim(),
        category: data.category,
        quantity: Number(data.quantity),
        unit: data.unit,
        low_stock_threshold: Number(data.low_stock_threshold),
      }

      if (isEdit && id) {
        await updateStock.mutateAsync({ id, ...payload })
      } else {
        await addStock.mutateAsync(payload)
      }

      navigate('/school/stock')
    } catch (err: any) {
      console.error('Failed to save stock item:', err)
    }
  }

  if (isEdit && isLoading) return <LoadingScreen />

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-12">
      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3">
        <BackButton
          ownerTarget="/school/stock"
          schoolEmployeeTarget="/school/stock"
          fallback="/school/stock"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
        />
        <h1 className="page-title truncate">
          {isEdit ? t('editSchoolStock') : t('addSchoolStock')}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-4 sm:p-6">
        {/* Category Picker */}
        <div>
          <label className="label">{t('stockCategory')} *</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'computer' as const, label: t('computerSchoolStock'), icon: Monitor, color: 'text-blue-600' },
              { key: 'music' as const, label: t('musicSchoolStock'), icon: Music, color: 'text-purple-600' },
              { key: 'general' as const, label: t('generalSchoolStock'), icon: School, color: 'text-indigo-600' },
            ].map((cat) => {
              const Icon = cat.icon
              const active = selectedCat === cat.key
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all min-h-[56px] ${
                    active
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 ring-2 ring-blue-500/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon size={18} className={active ? 'text-blue-700 dark:text-blue-300' : cat.color} />
                  <span className="truncate w-full text-center">{cat.label}</span>
                </button>
              )
            })}
          </div>
          <input type="hidden" {...register('category', { required: true })} value={selectedCat} />
        </div>

        {/* Quick Suggestions for fast entry */}
        {!isEdit && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <Sparkles size={13} className="text-amber-500" />
              <span>Popular items (tap to auto-fill):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SUGGESTIONS[selectedCat].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleQuickSuggestion(s)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-650 text-gray-700 dark:text-gray-300 transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Item Name */}
        <div>
          <label className="label">{t('stockName')} *</label>
          <input
            className="input min-h-[44px]"
            placeholder="e.g. Logitech Optical Mouse"
            {...register('displayName', { required: 'Item name is required' })}
            autoFocus={!isEdit}
          />
          {errors.displayName && (
            <p className="text-red-500 text-xs mt-1">{errors.displayName.message}</p>
          )}
        </div>

        {/* Quantity & Unit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">{t('quantity')} *</label>
            <input
              type="number"
              min={0}
              step="0.1"
              className="input min-h-[44px]"
              {...register('quantity', { required: true, min: 0 })}
            />
          </div>

          <div>
            <label className="label">{t('unit')}</label>
            <select className="input min-h-[44px]" {...register('unit')}>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Low Stock Alert Threshold */}
        <div>
          <label className="label">{t('threshold')}</label>
          <input
            type="number"
            min={0}
            step="1"
            className="input min-h-[44px]"
            {...register('low_stock_threshold', { required: true, min: 0 })}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">{t('thresholdHint')}</p>
        </div>

        {/* Server errors */}
        {(addStock.error || updateStock.error) && (
          <p className="text-red-600 dark:text-red-400 text-sm font-medium">
            {((addStock.error || updateStock.error) as Error).message}
          </p>
        )}

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/school/stock')}
            className="btn-secondary flex-1 min-h-[48px]"
          >
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex-1 min-h-[48px] bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            {isSubmitting ? <Spinner className="w-5 h-5" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
