import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Package,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Plus,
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
    <div className="space-y-6 max-w-lg mx-auto pb-8">
      {/* Greeting Section */}
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-6">
        <p className="text-gray-500 text-sm">
          {t("welcomeBack")},{" "}
          <span className="font-semibold text-gray-800 text-lg">
            {profile?.full_name}
          </span>{" "}
          👋
        </p>
        <h1 className="text-2xl font-bold text-gray-800 mt-1">
          {t("myDashboard")}
        </h1>
      </div>

      {/* Low stock warning */}
      {lowStock > 0 && (
        <button
          onClick={() => navigate("/salon/stock")}
          className="card w-full flex items-center gap-4 bg-gradient-to-r from-orange-50 to-orange-100 border-0 border-l-4 border-orange-500 shadow-sm hover:shadow-md transition-all"
        >
          <div className="bg-orange-200 p-3 rounded-xl">
            <AlertTriangle className="text-orange-600" size={20} />
          </div>
          <div className="flex-1 text-left">
            <p className="font-bold text-orange-700">
              {lowStock} {t("itemsLowStock")}
            </p>
            <p className="text-xs text-gray-600">{t("checkStock")}</p>
          </div>
          <span className="text-orange-500 text-sm font-bold">→</span>
        </button>
      )}

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/salon/income/write")}
          className="card flex flex-col items-center gap-3 py-8 bg-gradient-to-br from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl border-0 group"
        >
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors text-3xl group-hover:scale-110 transition-transform">
            💵
          </div>
          <p className="font-bold text-sm text-white">{t("writeTodayGet")}</p>
        </button>

        <button
          onClick={() => navigate("/salon/stock")}
          className="card flex flex-col items-center gap-3 py-8 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl border-0 group"
        >
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-110 transition-transform">
            <Package className="text-white" size={28} />
          </div>
          <div className="text-center">
            <p className="font-bold text-sm text-white">{t("stock")}</p>
            {lowStock > 0 && (
              <span className="text-xs bg-white/30 text-white px-2 py-0.5 rounded-full font-bold backdrop-blur mt-1 inline-block">
                {lowStock} {t("lowStock")}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* ── Recent income ── */}
      {recentIncome.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-pink-500 rounded-full"></div>
              <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide">
                {t("recentIncome")}
              </h2>
            </div>
            <button
              onClick={() => navigate("/salon/income/write")}
              className="flex items-center gap-1 text-xs bg-pink-50 text-pink-600 font-semibold px-3 py-1.5 rounded-full hover:bg-pink-100 transition-colors"
            >
              <Plus size={14} />
              {t("addNew")}
            </button>
          </div>
          <div className="space-y-3">
            {recentIncome.map((entry, _index) => (
              <div
                key={entry.id}
                className="card flex items-center gap-4 py-4 px-4 hover:shadow-md transition-all border-l-4 border-pink-400 bg-white"
              >
                <div className="bg-gradient-to-br from-pink-100 to-pink-200 p-3 rounded-xl shrink-0">
                  <Calendar className="text-pink-600" size={18} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-800">
                    ETB {entry.amount.toLocaleString()}
                  </p>
                  {entry.notes && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {entry.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full">
                  <TrendingUp size={12} className="text-pink-400" />
                  <p className="text-xs text-gray-500 font-medium">
                    {entry.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentIncome.length === 0 && (
        <div className="card text-center py-12 bg-gradient-to-b from-gray-50 to-white border-2 border-dashed border-gray-200">
          <div className="text-5xl mb-4">📝</div>
          <p className="font-semibold text-gray-600">{t("noIncomeYet")}</p>
          <p className="text-sm text-gray-400 mt-1">
            {t("startRecordingToday")}
          </p>
          <button
            onClick={() => navigate("/salon/income/write")}
            className="mt-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:shadow-lg transition-all"
          >
            {t("writeTodayGet")}
          </button>
        </div>
      )}
    </div>
  );
}
