import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Package,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Plus,
  PenLine,
  GraduationCap,
} from "lucide-react";
import { useAuthStore } from "../../stores";
import {
  useMyIncomeStats,
  useLowStockCount,
  useDailyIncome,
} from "../../hooks/useData";
import { LoadingScreen } from "../../components/shared/Feedback";

export function SalonDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  const employeeId = profile?.employee_id ?? "";
  const { isLoading: l1 } = useMyIncomeStats(employeeId);
  const { data: lowStock = 0, isLoading: l2 } = useLowStockCount();
  const { data: income = [], isLoading: l3 } = useDailyIncome(employeeId);

  if (l1 || l2 || l3) return <LoadingScreen />;

  const recentIncome = income.slice(0, 5);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      {/* Greeting Section */}
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/40 dark:to-purple-950/40 rounded-2xl p-4 sm:p-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t("welcomeBack")},{" "}
          <span className="font-semibold text-gray-800 dark:text-gray-100 text-base sm:text-lg">
            {profile?.full_name}
          </span>{" "}
          👋
        </p>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">
          {t("myDashboard")}
        </h1>
      </div>

      {/* Low stock warning */}
      {lowStock > 0 && (
        <button
          onClick={() => navigate("/salon/stock")}
          className="card w-full flex items-center gap-3 sm:gap-4 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-950/40 dark:to-orange-900/30 border-0 border-l-4 border-orange-500 shadow-sm hover:shadow-md transition-all p-3 sm:p-4 text-left"
        >
          <div className="bg-orange-200 dark:bg-orange-800/50 p-2.5 sm:p-3 rounded-xl shrink-0">
            <AlertTriangle className="text-orange-600 dark:text-orange-400" size={20} />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="font-bold text-orange-700 dark:text-orange-400 text-sm sm:text-base">
              {lowStock} {t("itemsLowStock")}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{t("checkStock")}</p>
          </div>
          <span className="text-orange-500 text-sm font-bold shrink-0 px-1">→</span>
        </button>
      )}

      {/* ── Quick actions ── */}
      <div className={`grid grid-cols-1 ${profile?.can_manage_school ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3 sm:gap-4`}>
        <button
          onClick={() => navigate("/salon/income/write")}
          className="card flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-4 p-4 sm:py-7 bg-gradient-to-br from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 transition-all shadow-md hover:shadow-lg border-0 group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-105 shrink-0">
            <PenLine className="text-white" size={24} />
          </div>
          <p className="font-bold text-sm sm:text-base text-white">{t("writeTodayGet")}</p>
        </button>

        <button
          onClick={() => navigate("/salon/stock")}
          className="card flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-4 p-4 sm:py-7 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg border-0 group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-105 shrink-0">
            <Package className="text-white" size={24} />
          </div>
          <div className="text-left sm:text-center">
            <p className="font-bold text-sm sm:text-base text-white">{t("stock")}</p>
            <div className="flex flex-wrap items-center justify-start sm:justify-center gap-1 mt-1">
              {profile?.can_manage_stock && (
                <span className="text-[11px] bg-white/30 text-white px-2 py-0.5 rounded-full font-bold backdrop-blur inline-flex items-center gap-1">
                  👑 {t("stockManager")}
                </span>
              )}
              {lowStock > 0 && (
                <span className="text-xs sm:text-sm bg-white/30 text-white px-2.5 py-0.5 rounded-full font-bold backdrop-blur inline-block">
                  {lowStock} {t("lowStock")}
                </span>
              )}
            </div>
          </div>
        </button>

        {profile?.can_manage_school && (
          <button
            onClick={() => navigate("/school")}
            className="card flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-4 p-4 sm:py-7 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 transition-all shadow-md hover:shadow-lg border-0 group"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-105 shrink-0">
              <GraduationCap className="text-white" size={26} />
            </div>
            <div className="text-left sm:text-center">
              <p className="font-bold text-sm sm:text-base text-white">{t("yabokSchool")}</p>
              <div className="flex flex-wrap items-center justify-start sm:justify-center gap-1 mt-1">
                <span className="text-[11px] bg-white/30 text-white px-2 py-0.5 rounded-full font-bold backdrop-blur inline-flex items-center gap-1">
                  <GraduationCap size={12} className="inline" /> {t("schoolManager")}
                </span>
              </div>
            </div>
          </button>
        )}
      </div>

      {/* ── Recent income ── */}
      {recentIncome.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-pink-500 rounded-full"></div>
              <h2 className="font-bold text-gray-700 dark:text-gray-200 text-sm sm:text-base uppercase tracking-wide">
                {t("recentIncome")}
              </h2>
            </div>
            <button
              onClick={() => navigate("/salon/income/write")}
              className="flex items-center gap-1 text-xs sm:text-sm bg-pink-50 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 font-bold px-3 py-1.5 min-h-[38px] rounded-full hover:bg-pink-100 transition-colors"
            >
              <Plus size={15} />
              {t("addNew")}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
            {recentIncome.map((entry) => (
              <div
                key={entry.id}
                className="card flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 hover:shadow-md transition-all border-l-4 border-pink-400"
              >
                <div className="bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-900/40 dark:to-pink-800/40 p-2.5 sm:p-3 rounded-xl shrink-0">
                  <Calendar className="text-pink-600 dark:text-pink-400" size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-gray-800 dark:text-gray-100 text-base sm:text-lg whitespace-nowrap">
                    ETB {entry.amount.toLocaleString()}
                  </p>
                  {entry.notes && (
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate mt-0.5 font-medium">
                      {entry.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800 px-3 py-1 rounded-full shrink-0">
                  <TrendingUp size={14} className="text-pink-500" />
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 font-semibold">
                    {entry.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentIncome.length === 0 && (
        <div className="card text-center py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-700">
          <div className="text-5xl mb-4">📝</div>
          <p className="font-semibold text-gray-700 dark:text-gray-200">{t("noIncomeYet")}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t("startRecordingToday")}
          </p>
          <button
            onClick={() => navigate("/salon/income/write")}
            className="mt-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-2.5 min-h-[44px] rounded-xl font-semibold text-sm hover:shadow-lg transition-all"
          >
            {t("writeTodayGet")}
          </button>
        </div>
      )}
    </div>
  );
}
