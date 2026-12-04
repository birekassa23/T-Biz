import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import type { StockItem, StockUsage, StockTransaction } from '../types'

// ─── STOCK ───────────────────────────────────────────────
export interface StockActivityItem extends StockTransaction {
  stock_items?:
    | {
        name: string
        unit: string
      }
    | {
        name: string
        unit: string
      }[]
    | null
  itemName?: string
  itemUnit?: string
  performerName?: string
}

const LOCAL_STOCK_ACT_KEY = 'tbiz_stock_activities'

export function getLocalStockActivities(userId?: string): StockActivityItem[] {
  try {
    const key = `${LOCAL_STOCK_ACT_KEY}_${userId || 'all'}`
    const raw = localStorage.getItem(key)
    if (!raw) {
      if (userId && userId !== 'all') {
        const allRaw = localStorage.getItem(`${LOCAL_STOCK_ACT_KEY}_all`)
        if (allRaw) {
          const list = JSON.parse(allRaw) as StockActivityItem[]
          return list.filter((a) => a.created_by === userId)
        }
      }
      return []
    }
    return JSON.parse(raw) as StockActivityItem[]
  } catch {
    return []
  }
}

export function saveLocalStockActivity(userId: string | undefined, act: StockActivityItem) {
  try {
    if (userId) {
      const userKey = `${LOCAL_STOCK_ACT_KEY}_${userId}`
      const existingUser = getLocalStockActivities(userId)
      const updatedUser = [act, ...existingUser.filter((item) => item.id !== act.id)].slice(0, 50)
      localStorage.setItem(userKey, JSON.stringify(updatedUser))
    }

    const allKey = `${LOCAL_STOCK_ACT_KEY}_all`
    const rawAll = localStorage.getItem(allKey)
    const existingAll: StockActivityItem[] = rawAll ? JSON.parse(rawAll) : []
    const updatedAll = [act, ...existingAll.filter((item) => item.id !== act.id)].slice(0, 50)
    localStorage.setItem(allKey, JSON.stringify(updatedAll))
  } catch {
    // Ignore localStorage write error
  }
}

export function parseStockActionInfo(
  notes?: string | null,
  quantityAdded: number = 0,
  fallbackPerformer?: string
): {
  verb: string
  key: 'added_by' | 'restocked_by' | 'updated_by'
  performer: string
} {
  const n = (notes || '').trim()

  // 1. Look for explicit pattern: [Added/Restocked/Updated/Adjusted] by [Name]
  const match = n.match(/(Added|Restocked|Updated|Adjusted)\s+by\s+([^·:,]+)/i)
  if (match) {
    const action = match[1].toLowerCase()
    const name = match[2].trim()
    if (action === 'added') {
      return { verb: 'Added by', key: 'added_by', performer: name || fallbackPerformer || 'Staff' }
    }
    if (action === 'restocked') {
      return { verb: 'Restocked by', key: 'restocked_by', performer: name || fallbackPerformer || 'Staff' }
    }
    return { verb: 'Updated by', key: 'updated_by', performer: name || fallbackPerformer || 'Staff' }
  }

  // 2. Infer action from content or quantity
  const lower = n.toLowerCase()
  if (lower.startsWith('added') || lower.includes('new item')) {
    return { verb: 'Added by', key: 'added_by', performer: fallbackPerformer || 'Staff' }
  }
  if (lower.includes('restock') || quantityAdded > 0) {
    return { verb: 'Restocked by', key: 'restocked_by', performer: fallbackPerformer || 'Staff' }
  }
  return { verb: 'Updated by', key: 'updated_by', performer: fallbackPerformer || 'Staff' }
}

export function useStock() {
  return useQuery({
    queryKey: ['stock', 'salon'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('*')
        .not('name', 'ilike', '[School%')
        .order('name')
      if (error) throw error
      return data as StockItem[]
    },
  })
}

export function useLowStockCount() {
  return useQuery({
    queryKey: ['stock', 'salon', 'low'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_items')
        .select('name, quantity, low_stock_threshold')
        .not('name', 'ilike', '[School%')
      if (error) throw error
      return (data as StockItem[]).filter(
        (i) => i.quantity <= i.low_stock_threshold
      ).length
    },
  })
}

export function useAddStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<StockItem>) => {
      const { data: inserted, error } = await supabase
        .from('stock_items')
        .insert(data)
        .select()
        .single()
      if (error) throw error

      const profile = useAuthStore.getState().profile
      const canManage =
        profile?.role === 'owner' ||
        (profile?.role === 'salon_employee' && !!profile?.can_manage_stock)

      if (canManage && inserted) {
        const userId = profile?.id
        const qty = Number(data.quantity || 0)
        const performerName = profile?.full_name || 'Staff'
        const actNote = `Added by ${performerName}: ${data.name || 'Stock Item'}`

        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: inserted.id,
          quantity_added: qty,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: data.name ?? 'Stock Item',
          itemUnit: data.unit ?? 'pcs',
          performerName,
          stock_items: {
            name: data.name ?? 'Stock Item',
            unit: data.unit ?? 'pcs',
          },
        })

        // 2. Insert into Supabase stock_transactions for cross-device visibility
        try {
          const { error: txErr } = await supabase.from('stock_transactions').insert({
            stock_item_id: inserted.id,
            quantity_added: qty,
            notes: actNote,
            created_by: userId ?? null,
          })
          if (txErr) {
            console.warn('Could not record stock transaction in Supabase:', txErr.message)
          }
        } catch (txErr) {
          console.warn('Could not record stock transaction in Supabase:', txErr)
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useUpdateStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<StockItem> & { id: string }) => {
      const { error } = await supabase
        .from('stock_items')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error

      const profile = useAuthStore.getState().profile
      const canManage =
        profile?.role === 'owner' ||
        (profile?.role === 'salon_employee' && !!profile?.can_manage_stock)

      if (canManage) {
        const userId = profile?.id
        const performerName = profile?.full_name || 'Staff'
        const actNote = `Updated by ${performerName}: ${data.name || 'Stock Item'}`

        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: id,
          quantity_added: 0,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: data.name ?? 'Stock Item',
          itemUnit: data.unit ?? 'pcs',
          performerName,
          stock_items: {
            name: data.name ?? 'Stock Item',
            unit: data.unit ?? 'pcs',
          },
        })

        try {
          await supabase.from('stock_transactions').insert({
            stock_item_id: id,
            quantity_added: 0,
            notes: actNote,
            created_by: userId ?? null,
          })
        } catch {
          // Ignore
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useDeleteStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stock_items').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['stock'] }),
  })
}

// ─── STOCK RESTOCKING ─────────────────────────────────────
function isMissingRpcError(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null
  return (
    e?.code === 'PGRST202' ||
    e?.code === '42883' ||
    !!e?.message?.includes('Could not find the function')
  )
}

export function useRestockItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      itemId,
      quantityToAdd,
      notes,
    }: {
      itemId: string
      quantityToAdd: number
      notes?: string
    }) => {
      const profile = useAuthStore.getState().profile
      const canManage =
        profile?.role === 'owner' ||
        (profile?.role === 'salon_employee' && !!profile?.can_manage_stock)
      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      const actNote = `Restocked by ${performerName}${notes?.trim() ? ` · ${notes.trim()}` : ''}`

      // Fetch item metadata for local activity display
      const { data: current, error: fetchErr } = await supabase
        .from('stock_items')
        .select('id, quantity, name, unit')
        .eq('id', itemId)
        .single()
      if (fetchErr) throw fetchErr
      const typedCurrent = current as StockItem

      // Prefer atomic server-side RPC (updates stock + writes audit log in one transaction)
      let usedRpc = false
      const { error: rpcErr } = await supabase.rpc('adjust_stock_quantity', {
        p_item_id: itemId,
        p_delta: quantityToAdd,
        p_notes: actNote,
      })

      if (!rpcErr) {
        usedRpc = true
      } else if (!isMissingRpcError(rpcErr)) {
        throw rpcErr
      } else {
        // Fallback for pre-v2.3 databases without RPC
        const { error: updateErr } = await supabase
          .from('stock_items')
          .update({
            quantity: Math.max(0, typedCurrent.quantity + quantityToAdd),
            updated_at: new Date().toISOString(),
          })
          .eq('id', itemId)
        if (updateErr) throw updateErr
      }

      if (canManage) {
        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: itemId,
          quantity_added: quantityToAdd,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: typedCurrent.name,
          itemUnit: typedCurrent.unit,
          performerName,
          stock_items: {
            name: typedCurrent.name,
            unit: typedCurrent.unit,
          },
        })

        if (!usedRpc) {
          try {
            const { error: txErr } = await supabase.from('stock_transactions').insert({
              stock_item_id: itemId,
              quantity_added: quantityToAdd,
              notes: actNote,
              created_by: userId ?? null,
            })
            if (txErr) {
              console.warn('Could not record stock transaction in Supabase:', txErr.message)
            }
          } catch (txErr) {
            console.warn('Could not record stock transaction audit log in Supabase:', txErr)
          }
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useStockTransactions(itemId?: string) {
  return useQuery({
    queryKey: ['stock-transactions', itemId ?? 'all'],
    queryFn: async () => {
      let serverTxs: StockActivityItem[] = []
      try {
        let q = supabase
          .from('stock_transactions')
          .select('*, stock_items(name, unit)')
          .order('created_at', { ascending: false })
          .limit(100)
        if (itemId) q = q.eq('stock_item_id', itemId)
        const { data, error } = await q
        if (!error && data) {
          let profMap = new Map<string, string>()
          try {
            const { data: profiles } = await supabase.from('profiles').select('id, full_name')
            if (profiles) {
              for (const p of profiles) {
                if (p.id && p.full_name) profMap.set(p.id, p.full_name)
              }
            }
          } catch {
            // Ignore
          }

          serverTxs = (data as unknown as StockActivityItem[]).map((tx) => {
            const rawItem = Array.isArray(tx.stock_items) ? tx.stock_items[0] : tx.stock_items
            return {
              ...tx,
              stock_items: rawItem ?? null,
              itemName: rawItem?.name ?? tx.itemName,
              itemUnit: rawItem?.unit ?? tx.itemUnit,
              performerName: (tx.created_by ? profMap.get(tx.created_by) : null) || tx.performerName || undefined,
            }
          })
        }
      } catch (err) {
        console.warn('Could not fetch server stock_transactions:', err)
      }

      // Merge with locally stored activities for all
      const localTxs = getLocalStockActivities('all')
      const seenIds = new Set(serverTxs.map((t) => t.id))
      const combined = [...serverTxs]
      for (const loc of localTxs) {
        if (!seenIds.has(loc.id) && (!itemId || loc.stock_item_id === itemId)) {
          combined.push(loc)
        }
      }

      combined.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      return combined
    },
  })
}

export function useMyStockTransactions(userId?: string) {
  return useQuery({
    queryKey: ['my-stock-transactions', userId ?? 'all'],
    queryFn: async () => {
      let serverTxs: StockActivityItem[] = []
      try {
        let q = supabase
          .from('stock_transactions')
          .select('id, stock_item_id, quantity_added, notes, created_by, created_at, stock_items(name, unit)')
          .order('created_at', { ascending: false })
          .limit(100)

        if (userId) {
          q = q.eq('created_by', userId)
        }

        const { data, error } = await q
        if (!error && data) {
          serverTxs = (data as unknown as StockActivityItem[]).map((tx) => {
            const rawItem = Array.isArray(tx.stock_items) ? tx.stock_items[0] : tx.stock_items
            return {
              ...tx,
              stock_items: rawItem ?? null,
              itemName: rawItem?.name ?? tx.itemName,
              itemUnit: rawItem?.unit ?? tx.itemUnit,
            }
          })
        }
      } catch (err) {
        console.warn('Could not fetch server stock_transactions:', err)
      }

      // Merge with locally stored activities for this user
      const localTxs = getLocalStockActivities(userId)
      const seenIds = new Set(serverTxs.map((t) => t.id))
      const combined = [...serverTxs]
      for (const loc of localTxs) {
        if (!seenIds.has(loc.id)) {
          combined.push(loc)
        }
      }

      // Sort newest first
      combined.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      return combined
    },
  })
}

// ─── STOCK USAGE ─────────────────────────────────────────
export function useStockUsageByIncome(incomeId: string) {
  return useQuery({
    queryKey: ['stock_usage', incomeId],
    queryFn: async () => {
      if (!incomeId) return []
      const { data, error } = await supabase
        .from('stock_usage')
        .select('*, stock_items(name, unit)')
        .eq('daily_income_id', incomeId)
      if (error) throw error
      return data as (StockUsage & { stock_items: { name: string; unit: string } })[]
    },
    enabled: !!incomeId,
  })
}

export interface UsedMaterialInput {
  stock_item_id: string
  quantity_used: number
}

export function useRecordIncomeWithMaterials() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      income,
      materials,
    }: {
      income: { employee_id: string; date: string; amount: number; notes: string | null }
      materials: UsedMaterialInput[]
    }) => {
      // 1. Prefer atomic server-side RPC (inserts income, stock_usage & deducts stock in one transaction)
      const { data: rpcData, error: rpcErr } = await supabase.rpc(
        'record_income_with_materials',
        {
          p_employee_id: income.employee_id,
          p_date: income.date,
          p_amount: income.amount,
          p_notes: income.notes,
          p_materials: materials,
        }
      )

      if (!rpcErr) {
        return rpcData
      }
      if (!isMissingRpcError(rpcErr)) {
        throw rpcErr
      }

      // 2. Fallback for pre-v2.3 databases without RPC
      const { data: incomeData, error: incomeErr } = await supabase
        .from('daily_income')
        .insert(income)
        .select()
        .single()
      if (incomeErr) throw incomeErr

      if (materials.length === 0) return incomeData

      const usageRows = materials.map((m) => ({
        daily_income_id: incomeData.id,
        stock_item_id: m.stock_item_id,
        quantity_used: m.quantity_used,
      }))
      const { error: usageErr } = await supabase.from('stock_usage').insert(usageRows)
      if (usageErr) {
        // Best-effort rollback of orphaned income row if usage insert fails
        await supabase.from('daily_income').delete().eq('id', incomeData.id)
        throw usageErr
      }

      for (const m of materials) {
        const { data: item } = await supabase
          .from('stock_items')
          .select('quantity')
          .eq('id', m.stock_item_id)
          .single()
        if (item) {
          const newQty = Math.max(0, item.quantity - m.quantity_used)
          const { error: updErr } = await supabase
            .from('stock_items')
            .update({ quantity: newQty, updated_at: new Date().toISOString() })
            .eq('id', m.stock_item_id)
          if (updErr) {
            console.warn('Could not deduct stock item:', updErr.message)
          }
        }
      }
      return incomeData
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['income'] })
      qc.invalidateQueries({ queryKey: ['daily_income'] })
      qc.invalidateQueries({ queryKey: ['salon_history'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock_usage'] })
    },
  })
}
