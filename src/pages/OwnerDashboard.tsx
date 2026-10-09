import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  Scissors,
  Banknote,
} from "lucide-react";
import {
  useSchoolHistory,
  useSalonHistory,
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
      color:
        "bg-white text-gray-900 border-2 border-gray-400 hover:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-500",
      active:
        "bg-teal-800 text-white border-2 border-teal-950 dark:bg-teal-600 dark:border-white shadow-md",
    },
    {
      key: "school",
      label: t("school"),
      color:
        "bg-white text-gray-900 border-2 border-gray-400 hover:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-500",
      active:
        "bg-blue-800 text-white border-2 border-blue-950 dark:bg-blue-600 dark:border-white shadow-md",
    },
    {
      key: "salon",
      label: t("beautySalon"),
      color:
        "bg-white text-gray-900 border-2 border-gray-400 hover:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-500",
      active:
        "bg-pink-700 text-white border-2 border-pink-900 dark:bg-pink-600 dark:border-white shadow-md",
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-950 dark:text-white tracking-tight leading-tight">
          {t("dashboard")}
        </h1>
      </div>



      {/* ── Module Cards: Yabok School on Left, Beauty Salon on Right ── */}
      <section aria-label="Business Modules" className="grid grid-cols-2 gap-3.5 sm:gap-4">
        {/* Left: Yabok School */}
        <button
          onClick={() => navigate("/school")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-blue-400 dark:border-blue-600 hover:shadow-lg hover:border-blue-600 dark:hover:border-blue-400 transition-all text-center group bg-gradient-to-br from-white to-blue-50/40 dark:from-gray-800 dark:to-blue-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-100 dark:bg-blue-900/60 rounded-2xl flex items-center justify-center text-blue-700 dark:text-blue-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-blue-200 dark:border-blue-700">
            <GraduationCap size={32} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-xl leading-snug">
              {t("yabokSchool")}
            </p>
          </div>
        </button>

        {/* Right: Beauty Salon */}
        <button
          onClick={() => navigate("/salon")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-pink-400 dark:border-pink-600 hover:shadow-lg hover:border-pink-600 dark:hover:border-pink-400 transition-all text-center group bg-gradient-to-br from-white to-pink-50/40 dark:from-gray-800 dark:to-pink-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-pink-100 dark:bg-pink-900/60 rounded-2xl flex items-center justify-center text-pink-700 dark:text-pink-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-pink-200 dark:border-pink-700">
            <Scissors size={32} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-xl leading-snug">
              {t("beautySalon")}
            </p>
          </div>
        </button>
      </section>

      {/* ── Recent Activity Section ── */}
      <section aria-label={t("recentActivity")} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-gray-950 dark:text-white text-xl sm:text-2xl tracking-tight">
            {t("recentActivity")}
          </h2>
          <button
            onClick={() =>
              navigate(
                filter === "salon" ? "/salon/history" : "/school/history"
              )
            }
            className="text-base text-teal-800 dark:text-teal-300 font-black min-h-[44px] flex items-center hover:text-teal-950 dark:hover:text-teal-100 transition-colors"
          >
            {t("viewAll")} →
          </button>
        </div>

        {/* Filter buttons */}
        <div className="flex gap-2.5 sm:gap-3">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex-1 py-2.5 px-3 min-h-[46px] rounded-xl text-sm sm:text-base font-black transition-all ${
                filter === f.key ? f.active : f.color
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Activity items list */}
        {visible.length === 0 ? (
          <div className="card p-8 text-center border-2 border-gray-300 dark:border-gray-700">
            <p className="text-gray-700 dark:text-gray-300 text-base font-bold">
              📋 {t("noData")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {visible.map((item) => (
              <div
                key={item.type + item.id}
                onClick={() => item.route && navigate(item.route)}
                className={`card flex items-center gap-3.5 sm:gap-4 p-4 border-2 border-gray-300 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-400 transition-all ${
                  item.route ? "cursor-pointer hover:shadow-md" : ""
                }`}
              >
                {/* Large Distinct Icon */}
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl border-2 ${
                    item.type === "school"
                      ? "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-700"
                      : "bg-pink-100 text-pink-900 border-pink-300 dark:bg-pink-900/60 dark:text-pink-200 dark:border-pink-700"
                  }`}
                >
                  {item.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg truncate">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span
                      className={`text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-black ${
                        item.type === "school"
                          ? "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200 border border-blue-300 dark:border-blue-700"
                          : "bg-pink-100 text-pink-900 dark:bg-pink-950 dark:text-pink-200 border border-pink-300 dark:border-pink-700"
                      }`}
                    >
                      {item.type === "school" ? (
                        <>
                          <GraduationCap size={14} className="inline mr-1" />
                          {t("school")}
                        </>
                      ) : (
                        <>
                          <Scissors size={14} className="inline mr-1" />
                          {t("salon")}
                        </>
                      )}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-bold">
                      {item.sub}
                    </span>
                  </div>
                </div>

                {/* High Contrast Amount */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Banknote
                    size={18}
                    className={
                      item.type === "school"
                        ? "text-blue-700 dark:text-blue-400"
                        : "text-pink-700 dark:text-pink-400"
                    }
                  />
                  <p
                    className={`font-black text-base sm:text-lg whitespace-nowrap ${
                      item.type === "school"
                        ? "text-blue-900 dark:text-blue-300"
                        : "text-pink-900 dark:text-pink-300"
                    }`}
                  >
                    ETB {item.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
