import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Monitor, TrendingUp, Banknote } from "lucide-react";
import { useAuthStore } from "../stores";
import { useSchoolHistory, useSalonHistory } from "../hooks/useData";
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
    <div className="space-y-5 max-w-lg mx-auto">
      {/* Greeting */}
      <div>
        <p className="text-gray-500 text-sm">
          {t("welcomeBack")},{" "}
          <span className="font-semibold text-gray-800">
            {profile?.full_name}
          </span>{" "}
          👑
        </p>
        <h1 className="page-title mt-0.5">{t("dashboard")}</h1>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/school/computer/students")}
          className="card flex flex-col items-center gap-3 py-6 hover:shadow-md hover:border-blue-300 border border-transparent transition-all text-center group"
        >
          <div className="w-14 h-14 bg-blue-100 group-hover:bg-blue-200 rounded-2xl flex items-center justify-center transition-colors">
            <Monitor className="text-blue-600" size={28} />
          </div>
          <div>
            <p className="font-bold text-gray-800">{t("school")}</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/salon/employees")}
          className="card flex flex-col items-center gap-3 py-6 hover:shadow-md hover:border-pink-300 border border-transparent transition-all text-center group"
        >
          <div className="w-14 h-14 bg-pink-100 group-hover:bg-pink-200 rounded-2xl flex items-center justify-center transition-colors text-3xl">
            👩
          </div>
          <div>
            <p className="font-bold text-gray-800">{t("beautySalon")}</p>
          </div>
        </button>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-700">{t("recentActivity")}</h2>
          <button
            onClick={() =>
              navigate(
                filter === "salon" ? "/salon/history" : "/school/history",
              )
            }
            className="text-xs text-teal-600 font-semibold"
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
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === f.key ? f.active : f.color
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
          <div className="space-y-2">
            {visible.map((item) => (
              <div
                key={item.type + item.id}
                onClick={() => item.route && navigate(item.route)}
                className={`card flex items-center gap-3 transition-shadow ${
                  item.route ? "cursor-pointer hover:shadow-md" : ""
                }`}
              >
                {/* Icon */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm ${
                    item.type === "school" ? "bg-blue-100" : "bg-pink-100"
                  }`}
                >
                  {item.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                        item.type === "school"
                          ? "bg-blue-50 text-blue-600"
                          : "bg-pink-50 text-pink-600"
                      }`}
                    >
                      {item.type === "school" ? (
                        <>
                          <Monitor size={9} className="inline mr-0.5" />
                          {t("school")}
                        </>
                      ) : (
                        <>
                          <span className="inline mr-0.5">👩</span>
                          {t("salon")}
                        </>
                      )}
                    </span>
                    <span className="text-xs text-gray-400">{item.sub}</span>
                  </div>
                </div>

                {/* Amount */}
                <div className="flex items-center gap-1 shrink-0">
                  {item.type === "school" ? (
                    <Banknote size={14} className="text-blue-500" />
                  ) : (
                    <TrendingUp size={14} className="text-pink-500" />
                  )}
                  <p
                    className={`font-bold text-sm ${
                      item.type === "school" ? "text-blue-700" : "text-pink-700"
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
