import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, X, Check, UserX, UserCheck } from 'lucide-react'
import { useSchoolEmployee, useUpdateSchoolEmployee } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, Spinner } from '../../components/shared/Feedback'

const SUBJECTS = ['Computer', 'Keyboard', 'Guitar', 'Kirar', 'All Subjects']

export function SchoolEmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: emp, isLoading, error, refetch } = useSchoolEmployee(id!)
  const update = useUpdateSchoolEmployee()

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ full_name: '', phone: '', subject: '', notes: '' })

  if (isLoading) return <LoadingScreen />
  if (error || !emp) return <ErrorMsg message="Employee not found" onRetry={refetch} />

  const startEdit = () => {
    setForm({
      full_name: emp.full_name,
      phone: emp.phone ?? '',
      subject: emp.subject ?? '',
      notes: emp.notes ?? '',
    })
    setEditing(true)
  }

  const saveEdit = async () => {
    await update.mutateAsync({
      id: id!,
      full_name: form.full_name || emp.full_name,
      phone: form.phone || null,
      subject: form.subject || null,
      notes: form.notes || null,
    })
    setEditing(false)
  }

  const toggleActive = async () => {
    const action = emp.is_active ? 'Deactivate' : 'Activate'
    if (!window.confirm(`${action} ${emp.full_name}?`)) return
    await update.mutateAsync({ id: id!, is_active: !emp.is_active })
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg shrink-0"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="page-title flex-1 truncate">{emp.full_name}</h1>

        {/* Edit / Save / Cancel controls */}
        {!editing ? (
          <button
            onClick={startEdit}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <Pencil size={16} className="text-gray-500" />
          </button>
        ) : (
          <div className="flex gap-1">
            <button
              onClick={() => setEditing(false)}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              <X size={18} className="text-gray-500" />
            </button>
            <button
              onClick={saveEdit}
              disabled={update.isPending}
              className="p-1.5 hover:bg-teal-100 dark:hover:bg-teal-900 rounded-lg"
            >
              {update.isPending
                ? <Spinner className="w-4 h-4 text-teal-600" />
                : <Check size={18} className="text-teal-600" />
              }
            </button>
          </div>
        )}
      </div>

      {/* Info / Edit card */}
      <div className="card space-y-4">
        {/* Avatar + name + status */}
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
            emp.is_active ? 'bg-teal-100' : 'bg-gray-100'
          }`}>
            <span className={`text-2xl font-black ${emp.is_active ? 'text-teal-700' : 'text-gray-400'}`}>
              {emp.full_name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="input text-base font-semibold mb-1"
                placeholder="Full name"
              />
            ) : (
              <p className="font-bold text-lg truncate">{emp.full_name}</p>
            )}
            <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
              emp.is_active
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500'
            }`}>
              {emp.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Phone */}
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Phone</p>
          {editing ? (
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input"
              placeholder="09xxxxxxxx"
              type="tel"
            />
          ) : (
            <p className="text-sm text-gray-700 dark:text-gray-200">{emp.phone ?? '—'}</p>
          )}
        </div>

        {/* Subject */}
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Subject / Department</p>
          {editing ? (
            <select
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input"
            >
              <option value="">— Select —</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-gray-700 dark:text-gray-200">{emp.subject ?? '—'}</p>
          )}
        </div>

        {/* Hire Date (read-only) */}
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Hire Date</p>
          <p className="text-sm text-gray-700 dark:text-gray-200">{emp.hire_date}</p>
        </div>

        {/* Notes */}
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Notes</p>
          {editing ? (
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input"
              rows={3}
              placeholder="Any additional info..."
            />
          ) : (
            <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-line">
              {emp.notes ?? '—'}
            </p>
          )}
        </div>
      </div>

      {/* Deactivate / Activate button */}
      <button
        onClick={toggleActive}
        disabled={update.isPending}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-colors disabled:opacity-50 ${
          emp.is_active
            ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40'
            : 'bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-900/40'
        }`}
      >
        {emp.is_active
          ? <><UserX size={16} /> Deactivate {emp.full_name}</>
          : <><UserCheck size={16} /> Activate {emp.full_name}</>
        }
      </button>
    </div>
  )
}
