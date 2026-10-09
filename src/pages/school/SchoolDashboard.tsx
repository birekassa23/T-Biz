import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  PenLine,
  BookOpen,
  Music,
  AlertTriangle,
  Banknote,
  Plus,
  Package,
} from "lucide-react";
import { useAuthStore } from "../../stores";
import {
  useAllStudents,
  useOverdueStudents,
  useSchoolHistory,
  useSchoolStock,
  useSchoolLowStockCount,
} from "../../hooks/useData";
import { LoadingScreen } from "../../components/shared/Feedback";

export function SchoolDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  const { data: allStudents = [], isLoading: l1 } = useAllStudents();
  const { data: overdue = [], isLoading: l2 } = useOverdueStudents();
  const { data: allPayments = [], isLoading: l3 } = useSchoolHistory();
  const { data: schoolStock = [] } = useSchoolStock();
  const { data: schoolLowStock = 0 } = useSchoolLowStockCount();

  if (l1 || l2 || l3) return <LoadingScreen />;

  const computerCount = allStudents.filter(
    (s) => s.course === "computer",
  ).length;
  const keyboardCount = allStudents.filter(
    (s) => s.course === "keyboard",
  ).length;
  const guitarCount = allStudents.filter((s) => s.course === "guitar").length;
  const kirarCount = allStudents.filter((s) => s.course === "kirar").length;
  const musicCount = keyboardCount + guitarCount + kirarCount;

  const recentPayments = allPayments.slice(0, 5);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      {/* Greeting Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 rounded-2xl p-4 sm:p-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t("welcomeBack")},{" "}
          <span className="font-semibold text-gray-800 dark:text-gray-100 text-base sm:text-lg">
            {profile?.full_name}
          </span>{" "}
          👋
        </p>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">
          {t("schoolDashboard")}
        </h1>
      </div>

      {/* ── Overdue alert banner ── */}
      {overdue.length > 0 && (
        <button
          onClick={() => navigate("/school/computer/overdue")}
          className="card w-full flex items-center gap-3 sm:gap-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-950/40 dark:to-red-900/30 border-0 border-l-4 border-red-500 shadow-sm hover:shadow-md transition-all p-3 sm:p-4 text-left"
        >
          <div className="bg-red-200 dark:bg-red-800/50 p-2.5 sm:p-3 rounded-xl shrink-0">
            <AlertTriangle className="text-red-600 dark:text-red-400" size={20} />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="font-bold text-red-700 dark:text-red-400 text-sm sm:text-base">
              {overdue.length} {t("overdueStudents")}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{t("overdueDesc")}</p>
          </div>
          <span className="text-red-500 text-sm font-bold shrink-0 px-1">→</span>
        </button>
      )}

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <button
          onClick={() => navigate("/school/computer/students/register")}
          className="card flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-4 p-4 sm:py-6 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg border-0 group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-105 shrink-0">
            <PenLine className="text-white" size={24} />
          </div>
          <p className="font-bold text-sm sm:text-base text-white">{t("registerStudent")}</p>
        </button>

        <button
          onClick={() => navigate("/school/history")}
          className="card flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-4 p-4 sm:py-6 bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg border-0 group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-105 shrink-0">
            <Banknote className="text-white" size={24} />
          </div>
          <p className="font-bold text-sm sm:text-base text-white">{t("paymentHistory")}</p>
        </button>

        <button
          onClick={() => navigate("/school/stock")}
          className="card relative flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-4 p-4 sm:py-6 bg-gradient-to-br from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg border-0 group"
        >
          {schoolLowStock > 0 && (
            <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 bg-amber-400 text-amber-950 text-xs font-black px-2 py-0.5 rounded-full shadow-sm animate-pulse">
              {schoolLowStock} {t("lowStock")}
            </span>
          )}
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-105 shrink-0">
            <Package className="text-white" size={24} />
          </div>
          <p className="font-bold text-sm sm:text-base text-white">{t("schoolStock")}</p>
        </button>
      </div>

      {/* ── School sections ── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
          <h2 className="font-bold text-gray-700 dark:text-gray-200 text-sm uppercase tracking-wide">
            {t("schools")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {/* Computer School */}
          <button
            onClick={() => navigate("/school/computer/students")}
            className="card w-full flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 hover:shadow-md transition-all border-l-4 border-blue-400 bg-gradient-to-r from-white to-blue-50/50 dark:from-gray-800 dark:to-blue-950/20"
          >
            <div className="bg-blue-100 dark:bg-blue-900/40 p-3 rounded-xl shrink-0">
              <BookOpen className="text-blue-600 dark:text-blue-400" size={22} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">{t("computerSchool")}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{t("basicComputer")}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">{computerCount}</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{t("students")}</p>
            </div>
          </button>

          {/* Music School */}
          <button
            onClick={() => navigate("/school/music/students")}
            className="card w-full flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 hover:shadow-md transition-all border-l-4 border-purple-400 bg-gradient-to-r from-white to-purple-50/50 dark:from-gray-800 dark:to-purple-950/20"
          >
            <div className="bg-purple-100 dark:bg-purple-900/40 p-3 rounded-xl shrink-0">
              <Music className="text-purple-600 dark:text-purple-400" size={22} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">{t("musicSchool")}</p>
              <div className="flex gap-1.5 mt-1 flex-wrap">
                <span className="text-xs bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-full text-purple-700 dark:text-purple-300 font-semibold">
                  🎹 {keyboardCount}
                </span>
                <span className="text-xs bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-full text-purple-700 dark:text-purple-300 font-semibold">
                  🎸 {guitarCount}
                </span>
                <span className="text-xs bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-full text-purple-700 dark:text-purple-300 font-semibold">
                  🪕 {kirarCount}
                </span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xl sm:text-2xl font-black text-purple-600 dark:text-purple-400">{musicCount}</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{t("students")}</p>
            </div>
          </button>

          {/* School Inventory */}
          <button
            onClick={() => navigate("/school/stock")}
            className="card w-full flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 hover:shadow-md transition-all border-l-4 border-amber-500 bg-gradient-to-r from-white to-amber-50/50 dark:from-gray-800 dark:to-amber-950/20"
          >
            <div className="bg-amber-100 dark:bg-amber-900/40 p-3 rounded-xl shrink-0">
              <Package className="text-amber-600 dark:text-amber-400" size={22} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">{t("schoolInventory")}</p>
                {schoolLowStock > 0 && (
                  <span className="text-[10px] sm:text-xs bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold px-1.5 py-0.5 rounded-full">
                    {schoolLowStock} {t("lowStock")}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">{t("schoolStockSubtitle")}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">{schoolStock.length}</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{t("entries")}</p>
            </div>
          </button>
        </div>
      </div>

      {/* ── Recent Activity ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-green-500 rounded-full"></div>
            <h2 className="font-bold text-gray-700 dark:text-gray-200 text-sm sm:text-base uppercase tracking-wide">
              {t("recentActivity")}
            </h2>
          </div>
          <button
            onClick={() => navigate("/school/history")}
            className="flex items-center gap-1 text-xs sm:text-sm bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 font-bold px-3 py-1.5 min-h-[38px] rounded-full hover:bg-green-100 transition-colors"
          >
            <Plus size={15} />
            {t("viewAll")}
          </button>
        </div>

        {recentPayments.length === 0 ? (
          <div className="card text-center py-10 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-700">
            <div className="text-4xl mb-3">📋</div>
            <p className="font-semibold text-gray-700 dark:text-gray-200">{t("noPayments")}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {t("noRecentPayments")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
            {recentPayments.map((p) => (
              <div
                key={p.id}
                className="card flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 cursor-pointer hover:shadow-md transition-all border-l-4 border-green-400"
                onClick={() =>
                  navigate(`/school/computer/students/${p.student_id}`)
                }
              >
                <div className="bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/40 dark:to-green-800/40 p-2.5 sm:p-3 rounded-xl shrink-0">
                  <Banknote size={20} className="text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 dark:text-gray-100 text-base sm:text-lg truncate">
                    {p.students?.full_name ?? "—"}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">
                      {p.payment_date}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                    <span className="text-xs sm:text-sm bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold px-2 py-0.5 rounded-full">
                      {t("for")} {p.month_paid_for}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-green-700 dark:text-green-400 text-sm sm:text-base whitespace-nowrap">
                    ETB {p.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
