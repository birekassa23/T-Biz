/**
 * Local-timezone date helpers to avoid UTC day-shift bugs
 * (e.g., midnight–03:00 EAT shifting to the previous UTC day).
 */

export function getLocalTodayStr(d: Date = new Date()): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return new Date(NaN)
  const datePart = dateStr.split('T')[0]
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  }
  return new Date(dateStr)
}

export function getLocalYearMonth(dateStr: string): { year: number; month: number } | null {
  if (!dateStr) return null
  const datePart = dateStr.split('T')[0]
  const match = datePart.match(/^(\d{4})-(\d{2})/)
  if (match) {
    return { year: Number(match[1]), month: Number(match[2]) }
  }
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return null
  return { year: parsed.getFullYear(), month: parsed.getMonth() + 1 }
}

export function formatDDMMYYYY(dateStr: string): string {
  if (!dateStr) return ''
  const datePart = dateStr.split('T')[0]
  const parts = datePart.split('-')
  if (parts.length === 3) {
    const [y, m, d] = parts
    return `${d}/${m}/${y}`
  }
  return dateStr
}

export function daysSinceLocalDate(dateStr: string, now: Date = new Date()): number {
  const d = parseLocalDate(dateStr)
  if (Number.isNaN(d.getTime())) return 0
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.floor((todayMidnight.getTime() - d.getTime()) / 86_400_000))
}
