import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  Scissors,
  Banknote,
  Package,
  User,
  Monitor,
  Piano,
  Guitar,
  CreditCard,
  ClipboardList,
} from "lucide-react";
import { KirarIcon } from "../components/icons/CourseIcons";
import {
  useSchoolHistory,
  useSalonHistory,
  useStockTransactions,
  useStudents,
  useAllProfiles,
  parseStockActionInfo,
  getStudentActionInfo,
  getPaymentPerformer,
} from "../hooks/useData";
import { LoadingScreen } from "../components/shared/Feedback";
import { studentDetailPath } from "../lib/routes";

function renderActivityIcon(subType: string, course?: string) {
  if (subType === "stock") return <Package size={20} />;
  if (subType === "salon") return <Scissors size={20} />;
  if (course === "computer") return <Monitor size={20} />;
  if (course === "keyboard") return <Piano size={20} />;
  if (course === "guitar") return <Guitar size={20} />;
  if (course === "kirar") return <KirarIcon size={20} />;
  if (subType === "payment") return <CreditCard size={20} />;
  return <GraduationCap size={20} />;
}

type Filter = "all" | "school" | "salon" | "stock";

export function OwnerDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<Filter>("all");

  const { data: schoolPayments = [], isLoading: l1 } = useSchoolHistory();
  const { data: salonEntries = [], isLoading: l2 } = useSalonHistory();
  const { data: stockTransactions = [], isLoading: l3 } = useStockTransactions();
  const { data: students = [] } = useStudents(["computer", "keyboard", "guitar", "kirar"]);
  const { data: profiles = [] } = useAllProfiles();

  const profileNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of profiles) {
      if (p.id && p.full_name) {
        map.set(p.id, p.full_name);
      }
    }
    return map;
  }, [profiles]);

  // Map stock transactions into activity items
  const stockItems = useMemo(() => {
    return stockTransactions.slice(0, 40).map((st) => {
      const rawItem = Array.isArray(st.stock_items) ? st.stock_items[0] : st.stock_items;
      const rawName = rawItem?.name || st.itemName || t("stockItem", "Stock Item");
      const isSchoolStock =
        rawName.toLowerCase().includes("[school") || rawName.toLowerCase().includes("school");
      const cleanName = rawName.replace(/^\[School:[^\]]+\]\s*/, "");
      const itemUnit = rawItem?.unit || st.itemUnit || "pcs";
      const performer =
        (st.created_by ? profileNameMap.get(st.created_by) : null) ||
        st.performerName ||
        t("staff", "Staff");
      const dateStr = st.created_at ? st.created_at.split("T")[0] : "";
      const actionInfo = parseStockActionInfo(st.notes, st.quantity_added, performer);

      return {
        id: st.id,
        type: "stock" as const,
        subType: isSchoolStock ? ("school" as const) : ("salon" as const),
        name: cleanName,
        actionVerb: actionInfo.verb,
        actionKey: actionInfo.key,
        performer: actionInfo.performer,
        sub: dateStr,
        rawTimestamp: st.created_at || dateStr,
        amount: st.quantity_added,
        unit: itemUnit,
        course: undefined as string | undefined,
        route: isSchoolStock ? "/school/stock" : "/salon/stock",
      };
    });
  }, [stockTransactions, profileNameMap, t]);

  // Merge and sort by exact timestamp desc, tag each with source
  const merged = useMemo(() => {
    // 1. Registered students
    const studentItems = students.slice(0, 30).map((s) => {
      const meta = getStudentActionInfo(s.id);
      const regPerformer =
        (s.created_by ? profileNameMap.get(s.created_by) : null) ||
        meta.registered_by ||
        (s.updated_by ? profileNameMap.get(s.updated_by) : null) ||
        t("staff", "Staff");

      const regDate = s.enrolled_date || (s.created_at ? s.created_at.split("T")[0] : "");
      return {
        id: `reg-${s.id}`,
        type: "school" as const,
        subType: "student" as const,
        name: `${s.full_name} (${s.course})`,
        actionVerb: t("registeredBy"),
        actionKey: "registered_by" as const,
        performer: regPerformer,
        sub: regDate,
        rawTimestamp: s.created_at || regDate,
        amount: s.monthly_fee,
        unit: undefined as string | undefined,
        course: s.course,
        route: studentDetailPath(s.id, s.course),
      };
    });

    // 2. School fee payments
    const paymentItems = schoolPayments.slice(0, 40).map((p) => {
      const recPerformer =
        (p.created_by ? profileNameMap.get(p.created_by) : null) ||
        getPaymentPerformer(p.id) ||
        t("staff", "Staff");

      return {
        id: p.id,
        type: "school" as const,
        subType: "payment" as const,
        name: `${p.students?.full_name ?? "—"} (${t("fee", "Fee")} - ${p.month_paid_for})`,
        actionVerb: t("recordedBy"),
        actionKey: "recorded_by" as const,
        performer: recPerformer,
        sub: p.payment_date,
        rawTimestamp: p.created_at || p.payment_date,
        amount: p.amount,
        unit: undefined as string | undefined,
        course: p.students?.course,
        route: studentDetailPath(p.student_id, p.students?.course),
      };
    });

    // 3. Salon service collections
    const salonItems = salonEntries.slice(0, 40).map((e) => {
      const performer = e.employees?.full_name ?? t("stylist", "Stylist");
      return {
        id: e.id,
        type: "salon" as const,
        subType: "salon" as const,
        name: `${performer} · ${e.notes || t("dailyIncome", "Daily Income")}`,
        actionVerb: t("collectedBy"),
        actionKey: "collected_by" as const,
        performer,
        sub: e.date,
        rawTimestamp: e.created_at || e.date,
        amount: e.amount,
        unit: undefined as string | undefined,
        course: undefined as string | undefined,
        route: "/salon/history",
      };
    });

    const list = [
      ...paymentItems,
      ...studentItems,
      ...salonItems,
      ...stockItems,
    ];

    list.sort((a, b) => {
      const timeA = a.rawTimestamp || a.sub;
      const timeB = b.rawTimestamp || b.sub;
      return timeB.localeCompare(timeA);
    });
    return list;
  }, [students, schoolPayments, salonEntries, stockItems, profileNameMap, t]);

  const [showAllLimit, setShowAllLimit] = useState(false);

  const filteredItems = useMemo(() => {
    return merged.filter((item) => {
      if (filter === "all") return true;
      if (filter === "stock") return item.type === "stock";
      if (filter === "school")
        return item.type === "school" || (item.type === "stock" && item.subType === "school");
      if (filter === "salon")
        return item.type === "salon" || (item.type === "stock" && item.subType === "salon");
      return true;
    });
  }, [merged, filter]);

  const visible = useMemo(() => {
    return filteredItems.slice(0, showAllLimit ? 50 : 16);
  }, [filteredItems, showAllLimit]);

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
    {
      key: "stock",
      label: t("stock"),
      color:
        "bg-white text-gray-900 border-2 border-gray-400 hover:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-500",
      active:
        "bg-purple-800 text-white border-2 border-purple-950 dark:bg-purple-600 dark:border-white shadow-md",
    },
  ];

  if (l1 || l2 || l3) return <LoadingScreen />;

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
                filter === "salon"
                  ? "/salon/history"
                  : filter === "stock"
                  ? "/salon/stock"
                  : "/school/history"
              )
            }
            className="text-base text-teal-800 dark:text-teal-300 font-black min-h-[44px] flex items-center hover:text-teal-950 dark:hover:text-teal-100 transition-colors"
          >
            {t("viewAll")} →
          </button>
        </div>

        {/* Filter buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`py-2.5 px-3 min-h-[46px] rounded-xl text-sm sm:text-base font-black transition-all text-center ${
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
            <p className="text-gray-700 dark:text-gray-300 text-base font-bold flex items-center justify-center gap-2">
              <ClipboardList size={20} className="text-gray-400" />
              <span>{t("noData")}</span>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {visible.map((item) => (
              <div
                key={item.type + item.id}
                onClick={() => item.route && navigate(item.route)}
                onKeyDown={(e) => {
                  if (item.route && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    navigate(item.route);
                  }
                }}
                role={item.route ? "button" : undefined}
                tabIndex={item.route ? 0 : undefined}
                aria-label={item.route ? `${item.name}, ${item.actionVerb} ${item.performer}` : undefined}
                className={`card flex items-center gap-3.5 sm:gap-4 p-4 border-2 border-gray-300 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all ${
                  item.route ? "cursor-pointer hover:shadow-md" : ""
                } ${
                  item.type === "stock"
                    ? "bg-gradient-to-r from-purple-50/40 to-white dark:from-purple-950/20 dark:to-gray-800 border-purple-300 dark:border-purple-800"
                    : ""
                }`}
              >
                {/* Large Distinct Icon */}
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border-2 ${
                    item.type === "school"
                      ? "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/60 dark:text-blue-300 dark:border-blue-700"
                      : item.type === "stock"
                      ? "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/60 dark:text-purple-300 dark:border-purple-700"
                      : "bg-pink-100 text-pink-700 border-pink-300 dark:bg-pink-900/60 dark:text-pink-300 dark:border-pink-700"
                  }`}
                >
                  {renderActivityIcon(item.subType, item.course)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg truncate">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {/* Action By badge */}
                    <span className="text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-bold bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 flex items-center gap-1 shadow-2xs">
                      <User size={12} className="text-gray-500 shrink-0" />
                      <span className="text-gray-600 dark:text-gray-400 font-semibold">{item.actionVerb}:</span>
                      <span className="font-black text-teal-800 dark:text-teal-300">{item.performer}</span>
                    </span>

                    <span
                      className={`text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-black ${
                        item.type === "school"
                          ? "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200 border border-blue-300 dark:border-blue-700"
                          : item.type === "stock"
                          ? "bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border border-purple-300 dark:border-purple-700"
                          : "bg-pink-100 text-pink-900 dark:bg-pink-950 dark:text-pink-200 border border-pink-300 dark:border-pink-700"
                      }`}
                    >
                      {item.type === "school" ? (
                        <>
                          <GraduationCap size={14} className="inline mr-1" />
                          {t("school")}
                        </>
                      ) : item.type === "stock" ? (
                        <>
                          <Package size={14} className="inline mr-1" />
                          {t("stock")}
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

                {/* High Contrast Amount or Quantity */}
                {item.type === "stock" ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs sm:text-sm font-black px-2.5 py-1.5 rounded-xl border flex items-center gap-1 whitespace-nowrap ${
                        item.amount >= 0
                          ? "bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-200 border-purple-300 dark:border-purple-700"
                          : "bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700"
                      }`}
                    >
                      {item.amount >= 0 ? `+${item.amount}` : `${item.amount}`} {item.unit || "pcs"}
                    </span>
                  </div>
                ) : (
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
                      className={`font-black text-base sm:text-lg whitespace-nowrap font-mono tabular-nums ${
                        item.type === "school"
                          ? "text-blue-900 dark:text-blue-300"
                          : "text-pink-900 dark:text-pink-300"
                      }`}
                    >
                      ETB {item.amount.toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {filteredItems.length > 16 && (
          <div className="flex justify-center pt-2">
            <button
              onClick={() => setShowAllLimit((prev) => !prev)}
              className="px-5 py-2.5 rounded-xl font-bold text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 transition-colors border border-gray-300 dark:border-gray-600 shadow-xs"
            >
              {showAllLimit ? `▲ ${t("showLess")}` : `▼ ${t("showMore")} (${filteredItems.length - 16} ${t("more")})`}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
