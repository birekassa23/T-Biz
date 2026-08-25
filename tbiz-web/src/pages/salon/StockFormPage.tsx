import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { ArrowLeft } from 'lucide-react'
import { useStock, useAddStock, useUpdateStock } from '../../hooks/useData'
import { Spinner } from '../../components/shared/Feedback'

const UNITS = ['pcs', 'bottle', 'kg', 'liter', 'box', 'g', 'ml']

interface FormData {
  name: string
  quantity: number
  unit: string
  low_stock_threshold: number
}

export function StockFormPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const { data: items = [] } = useStock()
  const existing = items.find((i) => i.id === id)

  const addStock = useAddStock()
  const updateStock = useUpdateStock()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    defaultValues: { unit: 'pcs', low_stock_threshold: 5 }
  })

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        quantity: existing.quantity,
        unit: existing.unit,
        low_stock_threshold: existing.low_stock_threshold,
      })
    }
  }, [existing])

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      quantity: Number(data.quantity),
      low_stock_threshold: Number(data.low_stock_threshold),
    }
    if (isEdit) {
      await updateStock.mutateAsync({ id: id!, ...payload })
    } else {
      await addStock.mutateAsync(payload)
    }
    navigate('/salon/stock')
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-100 rounded-lg">
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title">{isEdit ? `${t('edit')} ${t('stock')}` : t('addStock')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        <div>
          <label className="label">{t('stockName')} *</label>
          <input className="input" {...register('name', { required: true })} />
          {errors.name && <p className="text-red-500 text-xs mt-1">Required</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{t('quantity')} *</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="input"
              {...register('quantity', { required: true, min: 0 })}
            />
          </div>
          <div>
            <label className="label">{t('unit')}</label>
            <select className="input" {...register('unit')}>
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">{t('threshold')}</label>
          <input
            type="number"
            min={0}
            className="input"
            {...register('low_stock_threshold')}
          />
          <p className="text-xs text-gray-400 mt-1">Show warning when quantity drops below this</p>
        </div>

        {(addStock.error || updateStock.error) && (
          <p className="text-red-600 text-sm">
            {((addStock.error || updateStock.error) as Error).message}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            {t('cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Spinner className="w-4 h-4" /> : t('save')}
          </button>
        </div>
      </form>
    </div>
  )
}
