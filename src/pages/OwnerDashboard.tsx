import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Monitor, TrendingUp, Banknote, Package, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../stores";
import {
  useSchoolHistory,
  useSalonHistory,
  useSchoolLowStockCount,
  useLowStockCount,
} from "../hooks/useData";
import { LoadingScreen } from "../components/shared/Feedback";

const COURSE_EMOJI: Record<string, string> = {
  computer: "🖥️",
  keyboard: "🎹",
  guitar: "🎸",
  kirar: "🪕",
};

type Filter = "all" | "school" | "salon";

export function OwnerDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<Filter>("all");

  const { data: schoolPayments = [], isLoading: l1 } = useSchoolHistory();
  const { data: salonEntries = [], isLoading: l2 } = useSalonHistory();
  const { data: schoolLowStock = 0 } = useSchoolLowStockCount();
  const { data: salonLowStock = 0 } = useLowStockCount();

  if (l1 || l2) return <LoadingScreen />;

  // Merge and sort by date desc, tag each with source
  const merged = [
    ...schoolPayments.slice(0, 20).map((p) => ({
      id: p.id,
      type: "school" as const,
      name: p.students?.full_name ?? "—",
      sub: p.payment_date,
      amount: p.amount,
      emoji: COURSE_EMOJI[p.students?.course ?? "computer"],
      route: `/school/computer/students/${p.student_id}`,
    })),
    ...salonEntries.slice(0, 20).map((e) => ({
      id: e.id,
      type: "salon" as const,
      name: e.employees?.full_name ?? "—",
      sub: e.date,
      amount: e.amount,
      emoji: "✂️",
      route: null,
    })),
  ].sort((a, b) => b.sub.localeCompare(a.sub));

  const visible = merged
    .filter((item) => filter === "all" || item.type === filter)
    .slice(0, 8);

  const FILTERS: {
    key: Filter;
    label: string;
    color: string;
    active: string;
  }[] = [
    {
      key: "all",
      label: t("all"),
      color: "bg-gray-100 text-gray-600",
      active: "bg-teal-700 text-white",
    },
    {
      key: "school",
      label: t("school"),
      color: "bg-gray-100 text-gray-600",
      active: "bg-blue-600 text-white",
    },
    {
      key: "salon",
      label: t("beautySalon"),
      color: "bg-gray-100 text-gray-600",
      active: "bg-pink-600 text-white",
    },
  ];

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Greeting */}
      <div>
        <p className="text-gray-500 text-sm">
          {t("welcomeBack")},{" "}
          <span className="font-semibold text-gray-800 dark:text-gray-200">
            {profile?.full_name}
          </span>{" "}
          👑
        </p>
        <h1 className="page-title mt-0.5">{t("dashboard")}</h1>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <button
          onClick={() => navigate("/school/computer/students")}
          className="card flex flex-row sm:flex-col items-center sm:justify-center gap-4 sm:gap-3 p-4 sm:py-6 hover:shadow-md hover:border-blue-300 border border-transparent transition-all text-left sm:text-center group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-blue-100 dark:bg-blue-900/40 group-hover:bg-blue-200 rounded-2xl flex items-center justify-center transition-colors shrink-0">
            <Monitor className="text-blue-600 dark:text-blue-400" size={26} />
          </div>
          <div>
            <p className="font-bold text-gray-800 dark:text-gray-100 text-base">{t("school")}</p>
            <p className="text-xs text-gray-400 sm:hidden">Computer · Music · Payments</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/salon/employees")}
          className="card flex flex-row sm:flex-col items-center sm:justify-center gap-4 sm:gap-3 p-4 sm:py-6 hover:shadow-md hover:border-pink-300 border border-transparent transition-all text-left sm:text-center group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-pink-100 dark:bg-pink-900/40 group-hover:bg-pink-200 rounded-2xl flex items-center justify-center transition-colors text-2xl sm:text-3xl shrink-0">
            👩
          </div>
          <div>
            <p className="font-bold text-gray-800 dark:text-gray-100 text-base">{t("beautySalon")}</p>
            <p className="text-xs text-gray-400 sm:hidden">Employees · Income · Stock</p>
          </div>
        </button>
      </div>

      {/* Quick Stock & Operations Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/school/stock")}
          className="card flex items-center justify-between p-3.5 hover:shadow-md transition-all border-l-4 border-indigo-500 bg-gradient-to-r from-white to-indigo-50/30 dark:from-gray-800 dark:to-indigo-950/20 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Package size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-gray-800 dark:text-gray-100 text-sm truncate">
                {t("schoolStock")}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {t("schoolStockSubtitle")}
              </p>
            </div>
          </div>
          {schoolLowStock > 0 ? (
            <span className="text-xs bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-bold px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1">
              <AlertTriangle size={12} /> {schoolLowStock} {t("lowStock")}
            </span>
          ) : (
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 shrink-0 px-1">
              →
            </span>
          )}
        </button>

        <button
          onClick={() => navigate("/salon/stock")}
          className="card flex items-center justify-between p-3.5 hover:shadow-md transition-all border-l-4 border-pink-500 bg-gradient-to-r from-white to-pink-50/30 dark:from-gray-800 dark:to-pink-950/20 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-900/40 flex items-center justify-center text-pink-600 dark:text-pink-400 shrink-0">
              <Package size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-gray-800 dark:text-gray-100 text-sm truncate">
                {t("stock")} ({t("beautySalon")})
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                Shampoo · Conditioner · Colors
              </p>
            </div>
          </div>
          {salonLowStock > 0 ? (
            <span className="text-xs bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-bold px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1">
              <AlertTriangle size={12} /> {salonLowStock} {t("lowStock")}
            </span>
          ) : (
            <span className="text-xs font-semibold text-pink-600 dark:text-pink-400 shrink-0 px-1">
              →
            </span>
          )}
        </button>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-700 dark:text-gray-200 text-sm sm:text-base">{t("recentActivity")}</h2>
          <button
            onClick={() =>
              navigate(
                filter === "salon" ? "/salon/history" : "/school/history",
              )
            }
            className="text-xs sm:text-sm text-teal-600 dark:text-teal-400 font-semibold min-h-[44px] flex items-center px-1"
          >
            {t("viewAll")} →
          </button>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex-1 py-2 px-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                filter === f.key ? f.active : f.color + " dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Activity list */}
        {visible.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">
            📋 {t("noData")}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5">
            {visible.map((item) => (
              <div
                key={item.type + item.id}
                onClick={() => item.route && navigate(item.route)}
                className={`card flex items-center gap-2.5 sm:gap-3 p-3 sm:p-3.5 transition-shadow ${
                  item.route ? "cursor-pointer hover:shadow-md" : ""
                }`}
              >
                {/* Icon */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm ${
                    item.type === "school" ? "bg-blue-100 dark:bg-blue-900/40" : "bg-pink-100 dark:bg-pink-900/40"
                  }`}
                >
                  {item.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-base truncate">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        item.type === "school"
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                          : "bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300"
                      }`}
                    >
                      {item.type === "school" ? (
                        <>
                          <Monitor size={12} className="inline mr-1" />
                          {t("school")}
                        </>
                      ) : (
                        <>
                          <span className="inline mr-1">👩</span>
                          {t("salon")}
                        </>
                      )}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{item.sub}</span>
                  </div>
                </div>

                {/* Amount */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.type === "school" ? (
                    <Banknote size={16} className="text-blue-500" />
                  ) : (
                    <TrendingUp size={16} className="text-pink-500" />
                  )}
                  <p
                    className={`font-black text-sm sm:text-base whitespace-nowrap ${
                      item.type === "school" ? "text-blue-700 dark:text-blue-400" : "text-pink-700 dark:text-pink-400"
                    }`}
                  >
                    ETB {item.amount.toLocaleString()}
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
