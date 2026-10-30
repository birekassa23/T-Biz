import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Package,
  AlertTriangle,
  PenLine,
  GraduationCap,
  Banknote,
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCcw,
  User,
  Scissors,
  Crown,
  ClipboardList,
} from "lucide-react";
import { useAuthStore } from "../../stores";
import {
  useMyIncomeStats,
  useLowStockCount,
  useDailyIncome,
  useMyStockTransactions,
  parseStockActionInfo,
} from "../../hooks/useData";
import { LoadingScreen } from "../../components/shared/Feedback";

function formatDDMMYY(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const [y, m, d] = parts;
    return `${d}/${m}/${y}`;
  }
  return dateStr;
}

type UnifiedActivity =
  | {
      type: "income";
      id: string;
      date: string;
      timestamp: number;
      title: string;
      amount: number;
      actionVerb: string;
      performer: string;
      link: string;
    }
  | {
      type: "stock";
      id: string;
      date: string;
      timestamp: number;
      title: string;
      notes: string;
      actionVerb: string;
      performer: string;
      quantityAdded: number;
      unit: string;
      link: string;
    };

export function SalonDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  const employeeId = profile?.employee_id ?? "";
  const userId = profile?.id ?? "";
  const { isLoading: l1 } = useMyIncomeStats(employeeId);
  const { data: lowStock = 0, isLoading: l2 } = useLowStockCount();
  const { data: income = [], isLoading: l3 } = useDailyIncome(employeeId);
  const { data: stockActivities = [], isLoading: l4 } = useMyStockTransactions(userId);

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 10;

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Merge income and stock activities into a unified chronological activity feed
  const allActivities = useMemo<UnifiedActivity[]>(() => {
    const list: UnifiedActivity[] = [];

    // 1. Income entries
    for (const entry of income) {
      list.push({
        type: "income",
        id: entry.id,
        date: entry.date,
        timestamp: new Date(entry.created_at || entry.date).getTime(),
        title: entry.notes || t("dailyIncome"),
        amount: entry.amount,
        actionVerb: "Collected by",
        performer: profile?.full_name || t("me", "Me"),
        link: "/salon/history",
      });
    }

    // 2. Stock activities (restock, adjustments, additions)
    for (const act of stockActivities) {
      const actDate = act.created_at ? act.created_at.split("T")[0] : todayStr;
      const stockItemObj = Array.isArray(act.stock_items) ? act.stock_items[0] : act.stock_items;
      const itemName = stockItemObj?.name || act.itemName || t("stockItem", "Stock Item");
      const itemUnit = stockItemObj?.unit || act.itemUnit || "pcs";
      const actionInfo = parseStockActionInfo(
        act.notes,
        act.quantity_added,
        act.performerName || profile?.full_name || t("me", "Me")
      );
      list.push({
        type: "stock",
        id: act.id,
        date: actDate,
        timestamp: new Date(act.created_at).getTime(),
        title: itemName,
        notes: act.notes || (act.quantity_added >= 0 ? t("restocked", "Restocked") : t("stockAdjusted", "Stock Adjusted")),
        actionVerb: actionInfo.verb,
        performer: actionInfo.performer,
        quantityAdded: act.quantity_added,
        unit: itemUnit,
        link: "/salon/stock",
      });
    }

    // Sort newest first
    list.sort((a, b) => {
      if (b.date !== a.date) {
        return b.date.localeCompare(a.date);
      }
      return b.timestamp - a.timestamp;
    });

    return list;
  }, [income, stockActivities, todayStr, t]);

  // Filter entries by selected date (if any)
  const filteredActivities = useMemo(() => {
    if (!selectedDate) return allActivities;
    return allActivities.filter((entry) => entry.date === selectedDate);
  }, [allActivities, selectedDate]);

  const totalPages = Math.max(1, Math.ceil(filteredActivities.length / ITEMS_PER_PAGE));
  const currentSafePage = Math.min(currentPage, totalPages);

  // Paginated 10 rows at a time
  const paginatedActivities = useMemo(() => {
    const start = (currentSafePage - 1) * ITEMS_PER_PAGE;
    return filteredActivities.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredActivities, currentSafePage]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setCurrentPage(1);
  };

  const handleClearDate = () => {
    setSelectedDate("");
    setCurrentPage(1);
  };

  if (l1 || l2 || l3 || l4) return <LoadingScreen />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-950 dark:text-white tracking-tight leading-tight">
          {t("myDashboard")}
        </h1>
      </div>

      {/* ── Low Stock Alert Banner ── */}
      {lowStock > 0 && (
        <button
          onClick={() => navigate("/salon/stock")}
          className="card w-full flex items-center gap-3.5 sm:gap-4 p-4 border-2 border-orange-400 dark:border-orange-600 hover:border-orange-600 dark:hover:border-orange-400 hover:shadow-lg transition-all text-left bg-gradient-to-r from-orange-50 to-orange-100/60 dark:from-orange-950/40 dark:to-orange-900/30 group"
        >
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/60 rounded-2xl flex items-center justify-center shrink-0 border-2 border-orange-300 dark:border-orange-700 text-orange-600 dark:text-orange-400 group-hover:scale-105 transition-transform">
            <AlertTriangle size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-orange-700 dark:text-orange-400 text-base sm:text-lg">
              {lowStock} {t("itemsLowStock")}
            </p>
            <p className="text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 truncate">
              {t("checkStock")}
            </p>
          </div>
          <span className="text-orange-600 dark:text-orange-400 text-base font-black shrink-0 px-1 group-hover:translate-x-1 transition-transform">
            →
          </span>
        </button>
      )}

      {/* ── Salon Modules & Actions in Grid Form ── */}
      <section aria-label="Salon Modules" className="grid grid-cols-2 gap-3.5 sm:gap-4">
        {/* Write Daily Income */}
        <button
          onClick={() => navigate("/salon/income/write")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-pink-400 dark:border-pink-600 hover:shadow-lg hover:border-pink-600 dark:hover:border-pink-400 transition-all text-center group bg-gradient-to-br from-white to-pink-50/40 dark:from-gray-800 dark:to-pink-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-pink-100 dark:bg-pink-900/60 rounded-2xl flex items-center justify-center text-pink-700 dark:text-pink-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-pink-200 dark:border-pink-700">
            <PenLine size={30} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
              {t("writeTodayGet")}
            </p>
            <span className="inline-block mt-1 text-xs sm:text-sm font-bold text-pink-700 dark:text-pink-300 bg-pink-100/80 dark:bg-pink-950/70 px-2.5 py-0.5 rounded-full border border-pink-200 dark:border-pink-800">
              + {t("addNew")}
            </span>
          </div>
        </button>

        {/* Stock */}
        <button
          onClick={() => navigate("/salon/stock")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-purple-400 dark:border-purple-600 hover:shadow-lg hover:border-purple-600 dark:hover:border-purple-400 transition-all text-center group bg-gradient-to-br from-white to-purple-50/40 dark:from-gray-800 dark:to-purple-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-purple-100 dark:bg-purple-900/60 rounded-2xl flex items-center justify-center text-purple-700 dark:text-purple-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-purple-200 dark:border-purple-700">
            <Package size={30} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
              {t("stock")}
            </p>
            {lowStock > 0 ? (
              <span className="inline-block mt-1 text-xs sm:text-sm font-black text-amber-950 bg-amber-300 dark:bg-amber-400 px-2.5 py-0.5 rounded-full animate-pulse border border-amber-400">
                {lowStock} {t("lowStock")}
              </span>
            ) : profile?.can_manage_stock ? (
              <span className="inline-flex items-center gap-1 mt-1 text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 bg-purple-100/80 dark:bg-purple-950/70 px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                <Crown size={13} className="shrink-0 text-purple-600 dark:text-purple-400" />
                <span>{t("stockManager")}</span>
              </span>
            ) : (
              <span className="inline-block mt-1 text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 bg-purple-100/80 dark:bg-purple-950/70 px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                {t("stockManagement")}
              </span>
            )}
          </div>
        </button>

        {/* Yabok School (if authorized) */}
        {profile?.can_manage_school && (
          <button
            onClick={() => navigate("/school")}
            className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-blue-400 dark:border-blue-600 hover:shadow-lg hover:border-blue-600 dark:hover:border-blue-400 transition-all text-center group bg-gradient-to-br from-white to-blue-50/40 dark:from-gray-800 dark:to-blue-950/20 col-span-2 sm:col-span-1"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-100 dark:bg-blue-900/60 rounded-2xl flex items-center justify-center text-blue-700 dark:text-blue-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-blue-200 dark:border-blue-700">
              <GraduationCap size={30} />
            </div>
            <div>
              <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
                {t("yabokSchool")}
              </p>
              <span className="inline-flex items-center gap-1 mt-1 text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-300 bg-blue-100/80 dark:bg-blue-950/70 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                <GraduationCap size={14} className="shrink-0 text-blue-600 dark:text-blue-400" />
                <span>{t("schoolManager")}</span>
              </span>
            </div>
          </button>
        )}
      </section>

      {/* ── My Activities Section ── */}
      <section aria-label={t("myActivities", "My Activities")} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="font-black text-gray-950 dark:text-white text-xl sm:text-2xl tracking-tight">
              {t("myActivities", "My Activities")}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-semibold">
              {filteredActivities.length} {t("entries", "entries")} · 10 {t("entries", "entries")}/page
            </p>
          </div>
          <button
            onClick={() => navigate("/salon/history")}
            className="text-base text-teal-800 dark:text-teal-300 font-black min-h-[44px] flex items-center hover:text-teal-950 dark:hover:text-teal-100 transition-colors self-start sm:self-auto"
          >
            {t("viewAll")} →
          </button>
        </div>

        {/* Date Filter Bar (dd/mm/yy date selection) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 shadow-xs">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 flex-1 min-w-[260px]">
            {/* Native Date Picker */}
            <div className="relative flex items-center">
              <Calendar
                size={18}
                className="absolute left-3 text-pink-600 dark:text-pink-400 pointer-events-none"
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                aria-label="Filter activities by date"
                className="pl-9 pr-3 py-2 text-sm sm:text-base font-bold bg-gray-50 dark:bg-gray-900 text-gray-950 dark:text-white border-2 border-gray-300 dark:border-gray-600 rounded-xl focus:border-pink-500 dark:focus:border-pink-400 focus:outline-none min-h-[44px] cursor-pointer"
              />
            </div>

            {/* Quick Filter: Today */}
            <button
              type="button"
              onClick={() => handleDateChange(selectedDate === todayStr ? "" : todayStr)}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold min-h-[44px] transition-all flex items-center gap-1.5 border-2 ${
                selectedDate === todayStr
                  ? "bg-pink-600 text-white border-pink-700 shadow-xs"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:border-pink-400"
              }`}
            >
              <Calendar size={15} />
              <span>{t("today")}</span>
            </button>

            {/* Clear Filter button if date selected */}
            {selectedDate && (
              <button
                type="button"
                onClick={handleClearDate}
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold min-h-[44px] transition-all flex items-center gap-1.5 bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-2 border-red-300 dark:border-red-700 hover:bg-red-200"
              >
                <X size={16} />
                {t("clearFilter", "Clear")}
              </button>
            )}
          </div>

          {/* Current Date Status badge */}
          <div className="flex items-center gap-2">
            {selectedDate ? (
              <span className="text-xs sm:text-sm font-black bg-pink-100 dark:bg-pink-950 text-pink-900 dark:text-pink-200 px-3 py-1.5 rounded-xl border border-pink-300 dark:border-pink-700 inline-flex items-center gap-1.5">
                <Calendar size={14} className="text-pink-600 dark:text-pink-400" />
                <span>{formatDDMMYY(selectedDate)} ({filteredActivities.length})</span>
              </span>
            ) : (
              <span className="text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700">
                {t("all", "All Dates")} ({allActivities.length})
              </span>
            )}
          </div>
        </div>

        {paginatedActivities.length === 0 ? (
          <div className="card p-8 text-center border-2 border-gray-300 dark:border-gray-700 space-y-3">
            <p className="text-gray-700 dark:text-gray-300 text-base font-bold flex items-center justify-center gap-2">
              <ClipboardList size={20} className="text-gray-400" />
              <span>{selectedDate ? `${t("noData")} (${formatDDMMYY(selectedDate)})` : t("noData")}</span>
            </p>
            {selectedDate && (
              <button
                type="button"
                onClick={handleClearDate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-pink-100 dark:bg-pink-950 text-pink-900 dark:text-pink-200 border-2 border-pink-300 dark:border-pink-700 hover:bg-pink-200"
              >
                <RotateCcw size={16} />
                {t("clearFilter", "Show all activities")}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {paginatedActivities.map((act) => {
              if (act.type === "income") {
                return (
                  <div
                    key={`income-${act.id}`}
                    onClick={() => navigate(act.link)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(act.link);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${act.title}, ${formatDDMMYY(act.date)}, ETB ${act.amount.toLocaleString()}`}
                    className="card flex items-center gap-3.5 sm:gap-4 p-4 border-2 border-gray-300 dark:border-gray-700 hover:border-pink-500 dark:hover:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all cursor-pointer hover:shadow-md"
                  >
                    {/* Distinct Icon */}
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border-2 bg-pink-100 text-pink-700 border-pink-300 dark:bg-pink-900/60 dark:text-pink-300 dark:border-pink-700">
                      <Scissors size={20} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg truncate">
                        {act.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-bold bg-pink-100 text-pink-900 dark:bg-pink-950 dark:text-pink-200 border border-pink-300 dark:border-pink-700 flex items-center gap-1 shadow-2xs">
                          <User size={12} className="text-pink-600 dark:text-pink-400" />
                          <span className="font-semibold text-pink-700 dark:text-pink-300">{act.actionVerb}:</span>
                          <span className="font-black">{act.performer}</span>
                        </span>
                        <span className="text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-black bg-pink-100 text-pink-900 dark:bg-pink-950 dark:text-pink-200 border border-pink-300 dark:border-pink-700 inline-flex items-center gap-1">
                          <Calendar size={12} />
                          <span>{formatDDMMYY(act.date)}</span>
                        </span>
                      </div>
                    </div>

                    {/* High Contrast Amount */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Banknote
                        size={18}
                        className="text-pink-700 dark:text-pink-400"
                      />
                      <p className="font-black text-base sm:text-lg whitespace-nowrap text-pink-900 dark:text-pink-300 font-mono tabular-nums">
                        ETB {act.amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              }

              // Stock Management Activity Card
              return (
                <div
                  key={`stock-${act.id}`}
                  onClick={() => navigate(act.link)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(act.link);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${act.title}, ${act.notes || 'Stock activity'}`}
                  className="card flex items-center gap-3.5 sm:gap-4 p-4 border-2 border-purple-300 dark:border-purple-800 hover:border-purple-500 dark:hover:border-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all cursor-pointer hover:shadow-md bg-gradient-to-r from-purple-50/50 to-white dark:from-purple-950/20 dark:to-gray-800"
                >
                  {/* Distinct Icon */}
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border-2 bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/60 dark:text-purple-300 dark:border-purple-700">
                    <Package size={20} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg truncate">
                      {act.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-bold bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border border-purple-300 dark:border-purple-700 flex items-center gap-1 shadow-2xs">
                        <User size={12} className="text-purple-600 dark:text-purple-400" />
                        <span className="font-semibold text-purple-700 dark:text-purple-300">{act.actionVerb}:</span>
                        <span className="font-black">{act.performer}</span>
                      </span>
                      <span className="text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-black bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border border-purple-300 dark:border-purple-700 inline-flex items-center gap-1">
                        <Calendar size={12} />
                        <span>{formatDDMMYY(act.date)}</span>
                      </span>
                      {act.notes && (
                        <span className="text-xs text-purple-900 dark:text-purple-200 font-bold truncate max-w-[160px] bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-md border border-purple-200 dark:border-purple-800">
                          {act.notes}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity Added / Adjusted */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs sm:text-sm font-black px-2.5 py-1.5 rounded-xl border flex items-center gap-1 whitespace-nowrap ${
                        act.quantityAdded >= 0
                          ? "bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-200 border-purple-300 dark:border-purple-700"
                          : "bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700"
                      }`}
                    >
                      {act.quantityAdded >= 0 ? `+${act.quantityAdded}` : `${act.quantityAdded}`} {act.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Pagination Controls (10 rows per page) ── */}
        {filteredActivities.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between gap-3 pt-2 px-1">
            <button
              type="button"
              disabled={currentSafePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2.5 rounded-xl font-black text-sm min-h-[44px] flex items-center gap-1.5 border-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-950 dark:text-white hover:border-pink-500 hover:bg-pink-50/50 dark:hover:bg-pink-950/20"
            >
              <ChevronLeft size={18} />
              {t("previous", "Previous")}
            </button>

            <span className="text-xs sm:text-sm font-black text-gray-800 dark:text-gray-200">
              {t("page", "Page")} {currentSafePage} {t("of", "of")} {totalPages}
            </span>

            <button
              type="button"
              disabled={currentSafePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2.5 rounded-xl font-black text-sm min-h-[44px] flex items-center gap-1.5 border-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-950 dark:text-white hover:border-pink-500 hover:bg-pink-50/50 dark:hover:bg-pink-950/20"
            >
              {t("next", "Next")}
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
