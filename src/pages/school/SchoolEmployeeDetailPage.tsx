import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Pencil, X, Check, UserX, UserCheck } from 'lucide-react'
import { useSchoolEmployee, useUpdateSchoolEmployee } from '../../hooks/useData'
import { LoadingScreen, ErrorMsg, Spinner } from '../../components/shared/Feedback'
import { BackButton } from '../../components/shared/BackButton'
import { ConfirmDialog } from '../../components/shared/ConfirmDialog'

const SUBJECTS = ['Computer', 'Keyboard', 'Guitar', 'Kirar', 'All Subjects']

export function SchoolEmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: emp, isLoading, error, refetch } = useSchoolEmployee(id!)
  const update = useUpdateSchoolEmployee()

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ full_name: '', phone: '', subject: '', notes: '' })
  const [confirmActiveOpen, setConfirmActiveOpen] = useState(false)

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

  const handleConfirmToggleActive = async () => {
    try {
      await update.mutateAsync({ id: id!, is_active: !emp.is_active })
    } finally {
      setConfirmActiveOpen(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-8">
      {/* Header */}
      <div className="flex items-center gap-2">
        <BackButton
          ownerTarget="/school/employees"
          schoolEmployeeTarget="/school/employees"
          fallback="/school/employees"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
        />
        <h1 className="page-title flex-1 truncate">{emp.full_name}</h1>

        {/* Edit / Save / Cancel controls */}
        {!editing ? (
          <button
            onClick={startEdit}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors shrink-0"
            aria-label="Edit employee"
          >
            <Pencil size={18} className="text-gray-500 dark:text-gray-400" />
          </button>
        ) : (
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => setEditing(false)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
              aria-label="Cancel editing"
            >
              <X size={20} className="text-gray-500 dark:text-gray-400" />
            </button>
            <button
              onClick={saveEdit}
              disabled={update.isPending}
              className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
              aria-label="Save changes"
            >
              {update.isPending
                ? <Spinner className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                : <Check size={20} className="text-blue-600 dark:text-blue-400" />
              }
            </button>
          </div>
        )}
      </div>

      {/* Info / Edit card */}
      <div className="card space-y-4 p-4 sm:p-6">
        {/* Avatar + name + status */}
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
            emp.is_active ? 'bg-blue-100 dark:bg-blue-950/40' : 'bg-gray-100 dark:bg-gray-800'
          }`}>
            <span className={`text-2xl font-black ${emp.is_active ? 'text-blue-700 dark:text-blue-400' : 'text-gray-400'}`}>
              {emp.full_name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="input text-base font-semibold mb-1 min-h-[44px]"
                placeholder="Full name"
              />
            ) : (
              <p className="font-bold text-base sm:text-lg truncate text-gray-800 dark:text-gray-100">{emp.full_name}</p>
            )}
            <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full font-medium ${
              emp.is_active
                ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
            }`}>
              {emp.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Phone */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Phone</p>
          {editing ? (
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input min-h-[44px]"
              placeholder="09xxxxxxxx"
              type="tel"
            />
          ) : (
            <p className="text-base font-semibold text-gray-800 dark:text-gray-100">{emp.phone ?? '—'}</p>
          )}
        </div>

        {/* Subject */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Subject / Department</p>
          {editing ? (
            <select
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input min-h-[44px]"
            >
              <option value="">— Select —</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          ) : (
            <p className="text-base font-semibold text-gray-800 dark:text-gray-100">{emp.subject ?? '—'}</p>
          )}
        </div>

        {/* Hire Date (read-only) */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Hire Date</p>
          <p className="text-base font-semibold text-gray-800 dark:text-gray-100">{emp.hire_date}</p>
        </div>

        {/* Notes */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Notes</p>
          {editing ? (
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input min-h-[80px]"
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
        onClick={() => setConfirmActiveOpen(true)}
        disabled={update.isPending}
        className={`w-full min-h-[48px] flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm sm:text-base transition-colors disabled:opacity-50 border ${
          emp.is_active
            ? 'bg-red-50 text-red-600 hover:bg-red-100 border-red-200 dark:bg-red-950/40 dark:hover:bg-red-900/40 dark:text-red-400 dark:border-red-900/60'
            : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800'
        }`}
      >
        {emp.is_active
          ? <><UserX size={18} /> <span>Deactivate {emp.full_name}</span></>
          : <><UserCheck size={18} /> <span>Activate {emp.full_name}</span></>
        }
      </button>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmActiveOpen}
        title={`${emp.is_active ? 'Deactivate' : 'Activate'} Employee`}
        message={`Are you sure you want to ${emp.is_active ? 'deactivate' : 'activate'} ${emp.full_name}? ${
          emp.is_active ? 'They will no longer be able to log in or record student activities.' : 'They will regain access to manage student activities.'
        }`}
        confirmLabel={emp.is_active ? 'Deactivate' : 'Activate'}
        variant={emp.is_active ? 'danger' : 'primary'}
        isLoading={update.isPending}
        onConfirm={handleConfirmToggleActive}
        onClose={() => setConfirmActiveOpen(false)}
      />
    </div>
  )
}
