import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores'
import { saveLocalStockActivity } from './useStockData'
import { generateUUID } from '../lib/uuid'
import type { SchoolStockCategory, SchoolStockItem } from '../types'

// ─── SCHOOL STOCK ─────────────────────────────────────────
const LOCAL_SCHOOL_STOCK_KEY = 'tbiz_local_school_stock_items'

let serverAllowsSchoolStockRLS: boolean | null =
  typeof window !== 'undefined' && localStorage.getItem('tbiz_school_stock_rls') === 'false'
    ? false
    : null

export function setServerAllowsSchoolStockRLS(val: boolean) {
  serverAllowsSchoolStockRLS = val
  try {
    localStorage.setItem('tbiz_school_stock_rls', val ? 'true' : 'false')
  } catch {}
}

export function getLocalSchoolStock(): SchoolStockItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_SCHOOL_STOCK_KEY)
    if (!raw) return []
    return JSON.parse(raw) as SchoolStockItem[]
  } catch {
    return []
  }
}

export function saveLocalSchoolStockItem(item: SchoolStockItem) {
  try {
    const current = getLocalSchoolStock()
    const updated = [item, ...current.filter((i) => i.id !== item.id)]
    localStorage.setItem(LOCAL_SCHOOL_STOCK_KEY, JSON.stringify(updated))
  } catch {}
}

export function updateLocalSchoolStockItem(id: string, updates: Partial<SchoolStockItem>) {
  try {
    const current = getLocalSchoolStock()
    const updated = current.map((i) => (i.id === id ? { ...i, ...updates } : i))
    localStorage.setItem(LOCAL_SCHOOL_STOCK_KEY, JSON.stringify(updated))
  } catch {}
}

export function deleteLocalSchoolStockItem(id: string) {
  try {
    const current = getLocalSchoolStock()
    const updated = current.filter((i) => i.id !== id)
    localStorage.setItem(LOCAL_SCHOOL_STOCK_KEY, JSON.stringify(updated))
  } catch {}
}

export async function syncLocalSchoolStockToServer() {
  const localItems = getLocalSchoolStock()
  if (localItems.length === 0) return

  for (const item of localItems) {
    try {
      const { error } = await supabase.from('stock_items').upsert({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        low_stock_threshold: item.low_stock_threshold,
        created_at: item.created_at,
        updated_at: item.updated_at,
      })
      if (!error) {
        deleteLocalSchoolStockItem(item.id)
      }
    } catch {}
  }
}

export function useSchoolStock(category?: SchoolStockCategory | 'all') {
  return useQuery({
    queryKey: ['stock', 'school', category ?? 'all'],
    queryFn: async () => {
      let serverItems: SchoolStockItem[] = []
      try {
        const { data, error } = await supabase
          .from('stock_items')
          .select('*')
          .ilike('name', '[School%')
          .order('name')
        if (!error && data) {
          serverItems = data.map((row) => {
            const match = row.name.match(/^\[School:([a-z]+)\]\s*(.*)$/i)
            const cat = (match ? match[1].toLowerCase() : 'general') as SchoolStockCategory
            const displayName = match ? match[2] : row.name.replace(/^\[School\]\s*/i, '')
            return {
              ...row,
              displayName,
              category: (['computer', 'music', 'general'].includes(cat) ? cat : 'general') as SchoolStockCategory,
            }
          })
        }
      } catch {}

      // Merge with locally stored school stock items
      const localItems = getLocalSchoolStock()
      const serverIds = new Set(serverItems.map((i) => i.id))
      const merged = [...serverItems]
      for (const loc of localItems) {
        if (!serverIds.has(loc.id)) {
          merged.push(loc)
        }
      }

      // Auto-sync local items to cloud if user is owner or server permits
      const currentRole = useAuthStore.getState().profile?.role
      if ((currentRole === 'owner' || serverAllowsSchoolStockRLS === true) && localItems.length > 0) {
        syncLocalSchoolStockToServer().catch(() => {})
      }

      if (category && category !== 'all') {
        return merged.filter((i) => i.category === category)
      }
      return merged
    },
  })
}

export function useSchoolStockItem(id: string) {
  return useQuery({
    queryKey: ['stock', 'school', 'item', id],
    queryFn: async () => {
      if (!id) return null
      const localItem = getLocalSchoolStock().find((i) => i.id === id)

      try {
        const { data, error } = await supabase
          .from('stock_items')
          .select('*')
          .eq('id', id)
          .single()
        if (!error && data) {
          const match = data.name.match(/^\[School:([a-z]+)\]\s*(.*)$/i)
          const cat = (match ? match[1].toLowerCase() : 'general') as SchoolStockCategory
          const displayName = match ? match[2] : data.name.replace(/^\[School\]\s*/i, '')
          return {
            ...data,
            displayName,
            category: (['computer', 'music', 'general'].includes(cat) ? cat : 'general') as SchoolStockCategory,
          } as SchoolStockItem
        }
      } catch {}

      return localItem || null
    },
    enabled: !!id,
  })
}

export function useSchoolLowStockCount() {
  return useQuery({
    queryKey: ['stock', 'school', 'low'],
    queryFn: async () => {
      let serverData: any[] = []
      try {
        const { data, error } = await supabase
          .from('stock_items')
          .select('id, name, quantity, low_stock_threshold')
          .ilike('name', '[School%')
        if (!error && data) serverData = data
      } catch {}

      const localItems = getLocalSchoolStock()
      const serverIds = new Set(serverData.map((i) => i.id))
      const allItems = [...serverData]
      for (const loc of localItems) {
        if (!serverIds.has(loc.id)) allItems.push(loc)
      }

      return allItems.filter(
        (i) => i.quantity <= i.low_stock_threshold
      ).length
    },
  })
}

export function useAddSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      displayName,
      category,
      quantity,
      unit,
      low_stock_threshold,
    }: {
      displayName: string
      category: SchoolStockCategory
      quantity: number
      unit: string
      low_stock_threshold: number
    }) => {
      const fullName = `[School:${category}] ${displayName.trim()}`
      const profile = useAuthStore.getState().profile
      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      const insertedId = generateUUID()

      const { data: inserted, error } = await supabase
        .from('stock_items')
        .insert({
          id: insertedId,
          name: fullName,
          quantity,
          unit,
          low_stock_threshold,
        })
        .select()
        .single()

      if (error) {
        if (error.code === '42501' || error.message?.includes('row-level security')) {
          setServerAllowsSchoolStockRLS(false)
        }
        throw error
      }

      setServerAllowsSchoolStockRLS(true)
      const finalId = inserted?.id ?? insertedId

      saveLocalSchoolStockItem({
        id: finalId,
        name: fullName,
        displayName: displayName.trim(),
        category,
        quantity,
        unit,
        low_stock_threshold,
        created_at: inserted?.created_at ?? new Date().toISOString(),
        updated_at: inserted?.updated_at ?? new Date().toISOString(),
      })

      if (quantity >= 0) {
        const actNote = `Added by ${performerName}: ${displayName.trim()}`
        saveLocalStockActivity(userId, {
          id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          stock_item_id: finalId,
          quantity_added: quantity,
          notes: actNote,
          created_by: userId ?? null,
          created_at: new Date().toISOString(),
          itemName: fullName,
          itemUnit: unit,
          performerName,
          stock_items: {
            name: fullName,
            unit,
          },
        })

        try {
          await supabase.from('stock_transactions').insert({
            stock_item_id: finalId,
            quantity_added: quantity,
            notes: actNote,
            created_by: userId ?? null,
          })
        } catch {
          // Non-fatal audit log failure
        }
      }

      return { id: finalId }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useUpdateSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      displayName,
      category,
      quantity,
      unit,
      low_stock_threshold,
    }: {
      id: string
      displayName: string
      category: SchoolStockCategory
      quantity: number
      unit: string
      low_stock_threshold: number
    }) => {
      const fullName = `[School:${category}] ${displayName.trim()}`
      const profile = useAuthStore.getState().profile

      const { error } = await supabase
        .from('stock_items')
        .update({
          name: fullName,
          quantity,
          unit,
          low_stock_threshold,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)

      if (error) {
        if (error.code === '42501' || error.message?.includes('row-level security')) {
          setServerAllowsSchoolStockRLS(false)
        }
        throw error
      }

      setServerAllowsSchoolStockRLS(true)
      updateLocalSchoolStockItem(id, {
        name: fullName,
        displayName: displayName.trim(),
        category,
        quantity,
        unit,
        low_stock_threshold,
      })

      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      const actNote = `Updated by ${performerName}: ${displayName.trim()}`

      saveLocalStockActivity(userId, {
        id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        stock_item_id: id,
        quantity_added: 0,
        notes: actNote,
        created_by: userId ?? null,
        created_at: new Date().toISOString(),
        itemName: fullName,
        itemUnit: unit,
        performerName,
        stock_items: {
          name: fullName,
          unit,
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
        // Non-fatal audit log failure
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-transactions'] })
      qc.invalidateQueries({ queryKey: ['my-stock-transactions'] })
    },
  })
}

export function useDeleteSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('stock_items').delete().eq('id', id)
      if (error) {
        if (error.code === '42501' || error.message?.includes('row-level security')) {
          setServerAllowsSchoolStockRLS(false)
        }
        throw error
      }
      setServerAllowsSchoolStockRLS(true)
      deleteLocalSchoolStockItem(id)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}

export function useAdjustSchoolStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      itemId,
      changeAmount,
      reason,
    }: {
      itemId: string
      changeAmount: number
      reason: string
    }) => {
      const localItem = getLocalSchoolStock().find((i) => i.id === itemId)
      let currentQty = localItem ? localItem.quantity : 0
      let itemName = localItem ? localItem.name : ''
      let itemUnit = localItem ? localItem.unit : 'pcs'

      const { data: current, error: fetchErr } = await supabase
        .from('stock_items')
        .select('id, name, unit, quantity')
        .eq('id', itemId)
        .single()
      if (!fetchErr && current) {
        currentQty = current.quantity
        itemName = current.name
        itemUnit = current.unit
      }

      const profile = useAuthStore.getState().profile
      const userId = profile?.id
      const performerName = profile?.full_name || 'Staff'
      const actionVerb = changeAmount > 0 ? 'Restocked by' : 'Updated by'
      const actNote = `${actionVerb} ${performerName}${reason ? `: ${reason}` : ''}`

      let newQty = Math.max(0, currentQty + changeAmount)
      let usedRpc = false

      const { data: rpcNewQty, error: rpcErr } = await supabase.rpc('adjust_stock_quantity', {
        p_item_id: itemId,
        p_delta: changeAmount,
        p_notes: actNote,
      })

      if (!rpcErr) {
        usedRpc = true
        if (typeof rpcNewQty === 'number') newQty = rpcNewQty
        setServerAllowsSchoolStockRLS(true)
      } else if (
        rpcErr.code === 'PGRST202' ||
        rpcErr.code === '42883' ||
        rpcErr.message?.includes('Could not find the function')
      ) {
        const { error } = await supabase
          .from('stock_items')
          .update({
            quantity: newQty,
            updated_at: new Date().toISOString(),
          })
          .eq('id', itemId)
        if (error) {
          if (error.code === '42501' || error.message?.includes('row-level security')) {
            setServerAllowsSchoolStockRLS(false)
          }
          throw error
        }
        setServerAllowsSchoolStockRLS(true)
      } else {
        if (rpcErr.code === '42501' || rpcErr.message?.includes('row-level security')) {
          setServerAllowsSchoolStockRLS(false)
        }
        throw rpcErr
      }

      updateLocalSchoolStockItem(itemId, { quantity: newQty })

      saveLocalStockActivity(userId, {
        id: `local-stock-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        stock_item_id: itemId,
        quantity_added: changeAmount,
        notes: actNote,
        created_by: userId ?? null,
        created_at: new Date().toISOString(),
        itemName: itemName || 'School Supply',
        itemUnit: itemUnit,
        performerName,
        stock_items: {
          name: itemName || 'School Supply',
          unit: itemUnit,
        },
      })

      if (!usedRpc) {
        try {
          await supabase.from('stock_transactions').insert({
            stock_item_id: itemId,
            quantity_added: changeAmount,
            notes: actNote,
            created_by: userId ?? null,
          })
        } catch {
          // Non-fatal audit log failure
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
