/**
 * Central Data Hooks Facade (T-Biz Architecture)
 *
 * For maximum modularity, fast compilation, and clean domain separation,
 * hooks are organized into dedicated domain modules under src/hooks/:
 *   - useStudentData.ts: Students, payments, overdue tracking & school history
 *   - useSalonData.ts: Salon employees, daily income, today's totals & salon history
 *   - useProfileData.ts: Profiles, role syncing & permission toggles
 *   - useStockData.ts: Salon inventory, stock transactions, activity logs & material usage
 *   - useSchoolStockData.ts: School supplies, categories & supply adjustments
 *   - useSchoolEmployeeData.ts: School staff & instructor management
 *
 * All exports are re-exported here for 100% backwards compatibility across the application.
 */

export * from './useStudentData'
export * from './useSalonData'
export * from './useProfileData'
export * from './useStockData'
export * from './useSchoolStockData'
export * from './useSchoolEmployeeData'
