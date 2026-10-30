import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  BookOpen,
  AlertTriangle,
  Banknote,
  Package,
  User,
  PenLine,
  GraduationCap,
  Monitor,
  Piano,
  Guitar,
  CreditCard,
  ClipboardList,
  Clock,
  Music,
} from "lucide-react";
import { KirarIcon } from "../../components/icons/CourseIcons";
import {
  useAllStudents,
  useOverdueStudents,
  useSchoolHistory,
  useSchoolStock,
  useSchoolLowStockCount,
  getPaymentPerformer,
  getStudentActionInfo,
  getAllStudentActions,
  useMyStockTransactions,
  useStockTransactions,
  parseStockActionInfo,
} from "../../hooks/useData";
import { useAuthStore } from "../../stores";
import { LoadingScreen } from "../../components/shared/Feedback";

function renderCourseIcon(course?: string) {
  if (course === 'computer') return <Monitor size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />;
  if (course === 'keyboard') return <Piano size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />;
  if (course === 'guitar') return <Guitar size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />;
  if (course === 'kirar') return <KirarIcon size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />;
  return <GraduationCap size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />;
}

function formatDDMMYY(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("T")[0].split("-");
  if (parts.length === 3) {
    const [y, m, d] = parts;
    return `${d}/${m}/${y}`;
  }
  return dateStr;
}

type UnifiedSchoolActivity = {
  type: "payment" | "student_register" | "student_update" | "stock";
  id: string;
  date: string;
  timestamp: number;
  title: string;
  subtitle: string;
  amount?: number;
  actionVerb: string;
  performer: string;
  link: string;
  course?: string;
  quantityAdded?: number;
  unit?: string;
};

export function SchoolDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { profile } = useAuthStore();

  const userId = profile?.id ?? "";
  const employeeName = profile?.full_name || "Staff";
  const isEmployee = profile?.role === "school_employee" || profile?.role === "salon_employee";

  const { data: allStudents = [], isLoading: l1 } = useAllStudents();
  const { data: overdue = [], isLoading: l2 } = useOverdueStudents();
  const { data: allPayments = [], isLoading: l3 } = useSchoolHistory();
  const { data: schoolStock = [] } = useSchoolStock();
  const { data: schoolLowStock = 0 } = useSchoolLowStockCount();

  // Stock activities
  const { data: myStockActivities = [] } = useMyStockTransactions(isEmployee ? userId : undefined);
  const { data: allStockActivities = [] } = useStockTransactions();
  const stockActivities = isEmployee ? myStockActivities : allStockActivities;

  // Filter tab state
  const [filterType, setFilterType] = useState<"all" | "students" | "payments" | "stock">("all");

  // Build unified chronological activity feed
  const unifiedActivities = useMemo<UnifiedSchoolActivity[]>(() => {
    const list: UnifiedSchoolActivity[] = [];
    const studentMap = new Map(allStudents.map((s) => [s.id, s]));
    const seenKeys = new Set<string>();

    // 1. Fee Payments
    for (const p of allPayments) {
      const performer = getPaymentPerformer(p.id);
      const isMine =
        !isEmployee ||
        (performer && performer.toLowerCase() === employeeName.toLowerCase()) ||
        (!performer && isEmployee);

      if (isMine) {
        const key = `pay_${p.id}`;
        seenKeys.add(key);
        list.push({
          type: "payment",
          id: key,
          date: p.payment_date,
          timestamp: new Date(p.created_at || p.payment_date).getTime(),
          title: p.students?.full_name || "Student Payment",
          subtitle: `Fee for ${p.month_paid_for}`,
          amount: p.amount,
          actionVerb: "Recorded by",
          performer: performer || employeeName,
          link: `/school/computer/students/${p.student_id}`,
          course: p.students?.course || "computer",
        });
      }
    }

    // 2. Student Registrations & Updates
    const recentStudentActions = getAllStudentActions();

    for (const act of recentStudentActions) {
      const isMine =
        !isEmployee ||
        (act.name && act.name.toLowerCase() === employeeName.toLowerCase()) ||
        (!act.name && isEmployee);

      if (isMine) {
        const student = studentMap.get(act.studentId);
        const studentName = student?.full_name || "Student";
        const course = student?.course || "computer";
        const key = `${act.type}_${act.studentId}_${act.date}`;

        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          list.push({
            type: act.type === "register" ? "student_register" : "student_update",
            id: `act_${key}`,
            date: act.date ? act.date.split("T")[0] : new Date().toISOString().split("T")[0],
            timestamp: new Date(act.date).getTime(),
            title: studentName,
            subtitle:
              act.type === "register"
                ? `Enrolled in ${course.toUpperCase()}`
                : `Updated student info (${course.toUpperCase()})`,
            actionVerb: act.type === "register" ? "Registered by" : "Updated by",
            performer: act.name || employeeName,
            link: `/school/computer/students/${act.studentId}`,
            course,
          });
        }
      }
    }

    // Direct check from allStudents records
    for (const s of allStudents) {
      const meta = getStudentActionInfo(s.id);

      // Check registration
      if (meta.registered_by) {
        const isMine = !isEmployee || meta.registered_by.toLowerCase() === employeeName.toLowerCase();
        const key = `register_${s.id}_${meta.registered_at || s.enrolled_date}`;
        if (isMine && !seenKeys.has(key)) {
          seenKeys.add(key);
          const dateStr = meta.registered_at || s.enrolled_date || s.created_at;
          list.push({
            type: "student_register",
            id: `act_${key}`,
            date: dateStr ? dateStr.split("T")[0] : s.enrolled_date,
            timestamp: new Date(dateStr).getTime(),
            title: s.full_name,
            subtitle: `Enrolled in ${s.course.toUpperCase()}`,
            actionVerb: "Registered by",
            performer: meta.registered_by,
            link: `/school/computer/students/${s.id}`,
            course: s.course,
          });
        }
      } else if (isEmployee && !seenKeys.has(`register_${s.id}_${s.enrolled_date}`)) {
        // Fallback for employee registrations
        const key = `register_${s.id}_${s.enrolled_date}`;
        seenKeys.add(key);
        list.push({
          type: "student_register",
          id: `act_${key}`,
          date: s.enrolled_date,
          timestamp: new Date(s.created_at || s.enrolled_date).getTime(),
          title: s.full_name,
          subtitle: `Enrolled in ${s.course.toUpperCase()}`,
          actionVerb: "Registered by",
          performer: employeeName,
          link: `/school/computer/students/${s.id}`,
          course: s.course,
        });
      }

      // Check update
      if (meta.updated_by) {
        const isMine = !isEmployee || meta.updated_by.toLowerCase() === employeeName.toLowerCase();
        const key = `update_${s.id}_${meta.updated_at}`;
        if (isMine && !seenKeys.has(key)) {
          seenKeys.add(key);
          const dateStr = meta.updated_at || s.updated_at || new Date().toISOString();
          list.push({
            type: "student_update",
            id: `act_${key}`,
            date: dateStr ? dateStr.split("T")[0] : new Date().toISOString().split("T")[0],
            timestamp: new Date(dateStr).getTime(),
            title: s.full_name,
            subtitle: `Updated student info (${s.course.toUpperCase()})`,
            actionVerb: "Updated by",
            performer: meta.updated_by,
            link: `/school/computer/students/${s.id}`,
            course: s.course,
          });
        }
      }
    }

    // 3. School Stock Management Activities
    for (const act of stockActivities) {
      const actDate = act.created_at ? act.created_at.split("T")[0] : new Date().toISOString().split("T")[0];
      const stockItemObj = Array.isArray(act.stock_items) ? act.stock_items[0] : act.stock_items;
      const rawName = stockItemObj?.name || act.itemName || "School Supply";
      const cleanName = rawName.replace(/^\[School:[a-z]+\]\s*/i, "").replace(/^\[School\]\s*/i, "");
      const itemUnit = stockItemObj?.unit || act.itemUnit || "pcs";
      const actionInfo = parseStockActionInfo(
        act.notes,
        act.quantity_added,
        act.performerName || employeeName
      );

      const isMine =
        !isEmployee ||
        act.created_by === userId ||
        (actionInfo.performer && actionInfo.performer.toLowerCase() === employeeName.toLowerCase()) ||
        (act.performerName && act.performerName.toLowerCase() === employeeName.toLowerCase());

      if (isMine) {
        const key = `stock_${act.id}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          list.push({
            type: "stock",
            id: key,
            date: actDate,
            timestamp: new Date(act.created_at).getTime(),
            title: cleanName,
            subtitle: act.notes || (act.quantity_added > 0 ? `Restocked +${act.quantity_added} ${itemUnit}` : "Stock updated"),
            actionVerb: actionInfo.verb,
            performer: actionInfo.performer || employeeName,
            quantityAdded: act.quantity_added,
            unit: itemUnit,
            link: "/school/stock",
          });
        }
      }
    }

    // Sort newest first
    list.sort((a, b) => {
      if (b.date !== a.date) {
        return b.date.localeCompare(a.date);
      }
      return b.timestamp - a.timestamp;
    });

    return list;
  }, [allPayments, allStudents, stockActivities, isEmployee, employeeName, userId]);

  // Filter activities by tab
  const filteredActivities = useMemo(() => {
    if (filterType === "all") return unifiedActivities;
    if (filterType === "students")
      return unifiedActivities.filter(
        (a) => a.type === "student_register" || a.type === "student_update"
      );
    if (filterType === "payments") return unifiedActivities.filter((a) => a.type === "payment");
    if (filterType === "stock") return unifiedActivities.filter((a) => a.type === "stock");
    return unifiedActivities;
  }, [unifiedActivities, filterType]);

  if (l1 || l2 || l3) return <LoadingScreen />;

  const computerCount = allStudents.filter((s) => s.course === "computer").length;
  const keyboardCount = allStudents.filter((s) => s.course === "keyboard").length;
  const guitarCount = allStudents.filter((s) => s.course === "guitar").length;
  const kirarCount = allStudents.filter((s) => s.course === "kirar").length;
  const musicCount = keyboardCount + guitarCount + kirarCount;

  // Counts for filter chips
  const studentActsCount = unifiedActivities.filter(
    (a) => a.type === "student_register" || a.type === "student_update"
  ).length;
  const paymentActsCount = unifiedActivities.filter((a) => a.type === "payment").length;
  const stockActsCount = unifiedActivities.filter((a) => a.type === "stock").length;

  const sectionTitle = isEmployee ? t("myActivities", "My Activities") : t("recentActivity", "Recent Activity");

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-950 dark:text-white tracking-tight leading-tight">
          {t("schoolDashboard")}
        </h1>
      </div>

      {/* ── School Modules & Actions in Grid Form ── */}
      <section aria-label="School Modules" className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Computer School */}
        <button
          onClick={() => navigate("/school/computer/students")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-blue-400 dark:border-blue-600 hover:shadow-lg hover:border-blue-600 dark:hover:border-blue-400 transition-all text-center group bg-gradient-to-br from-white to-blue-50/40 dark:from-gray-800 dark:to-blue-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-100 dark:bg-blue-900/60 rounded-2xl flex items-center justify-center text-blue-700 dark:text-blue-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-blue-200 dark:border-blue-700">
            <BookOpen size={30} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
              {t("computerSchool")}
            </p>
            <span className="inline-block mt-1 text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-300 bg-blue-100/80 dark:bg-blue-950/70 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
              {computerCount} {t("students")}
            </span>
          </div>
        </button>

        {/* Music School */}
        <button
          onClick={() => navigate("/school/music/students")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-purple-400 dark:border-purple-600 hover:shadow-lg hover:border-purple-600 dark:hover:border-purple-400 transition-all text-center group bg-gradient-to-br from-white to-purple-50/40 dark:from-gray-800 dark:to-purple-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-purple-100 dark:bg-purple-900/60 rounded-2xl flex items-center justify-center text-purple-700 dark:text-purple-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-purple-200 dark:border-purple-700">
            <Music size={30} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
              {t("musicSchool")}
            </p>
            <span className="inline-block mt-1 text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 bg-purple-100/80 dark:bg-purple-950/70 px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
              {musicCount} {t("students")}
            </span>
          </div>
        </button>

        {/* School Stock */}
        <button
          onClick={() => navigate("/school/stock")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-amber-400 dark:border-amber-600 hover:shadow-lg hover:border-amber-600 dark:hover:border-amber-400 transition-all text-center group bg-gradient-to-br from-white to-amber-50/40 dark:from-gray-800 dark:to-amber-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-100 dark:bg-amber-900/60 rounded-2xl flex items-center justify-center text-amber-700 dark:text-amber-300 group-hover:scale-105 transition-transform shrink-0 border-2 border-amber-200 dark:border-amber-700">
            <Package size={30} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
              {t("schoolStock")}
            </p>
            {schoolLowStock > 0 ? (
              <span className="inline-block mt-1 text-xs sm:text-sm font-black text-amber-950 bg-amber-300 dark:bg-amber-400 px-2.5 py-0.5 rounded-full animate-pulse border border-amber-400">
                {schoolLowStock} {t("lowStock")}
              </span>
            ) : (
              <span className="inline-block mt-1 text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/70 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                {schoolStock.length} {t("entries")}
              </span>
            )}
          </div>
        </button>

        {/* Overdue Students */}
        <button
          onClick={() => navigate("/school/computer/overdue")}
          className="card flex flex-col items-center justify-center gap-3 p-4 sm:py-6 border-2 border-red-400 dark:border-red-600 hover:shadow-lg hover:border-red-600 dark:hover:border-red-400 transition-all text-center group bg-gradient-to-br from-white to-red-50/40 dark:from-gray-800 dark:to-red-950/20"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-red-100 dark:bg-red-900/60 rounded-2xl flex items-center justify-center text-red-700 dark:text-red-400 group-hover:scale-105 transition-transform shrink-0 border-2 border-red-200 dark:border-red-700">
            <AlertTriangle size={30} />
          </div>
          <div>
            <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg leading-snug">
              {t("overdueStudents")}
            </p>
            {overdue.length > 0 ? (
              <span className="inline-block mt-1 text-xs sm:text-sm font-black text-red-900 bg-red-200 dark:bg-red-950 dark:text-red-200 px-2.5 py-0.5 rounded-full border border-red-300 dark:border-red-700">
                {overdue.length} {t("overdue")}
              </span>
            ) : (
              <span className="inline-block mt-1 text-xs sm:text-sm font-bold text-green-700 dark:text-green-300 bg-green-100/80 dark:bg-green-950/70 px-2.5 py-0.5 rounded-full border border-green-200 dark:border-green-800">
                {t("paymentUpToDate")}
              </span>
            )}
          </div>
        </button>
      </section>

      {/* ── My Activities / Recent Activity Section ── */}
      <section aria-label={sectionTitle} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="font-black text-gray-950 dark:text-white text-xl sm:text-2xl tracking-tight">
              {sectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-semibold mt-0.5">
              {isEmployee
                ? `${unifiedActivities.length} activities logged by ${employeeName}`
                : `${unifiedActivities.length} school activities recorded`}
            </p>
          </div>
          <button
            onClick={() => navigate("/school/history")}
            className="text-base text-teal-800 dark:text-teal-300 font-black min-h-[44px] flex items-center hover:text-teal-950 dark:hover:text-teal-100 transition-colors self-start sm:self-auto"
          >
            {t("viewAll")} →
          </button>
        </div>

        {/* Quick Filter Chips */}
        {unifiedActivities.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap ${
                filterType === "all"
                  ? "bg-blue-600 text-white border-blue-700 shadow-2xs"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200"
              }`}
            >
              All ({unifiedActivities.length})
            </button>
            <button
              onClick={() => setFilterType("students")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "students"
                  ? "bg-blue-600 text-white border-blue-700 shadow-2xs"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200"
              }`}
            >
              <GraduationCap size={14} />
              <span>Students ({studentActsCount})</span>
            </button>
            <button
              onClick={() => setFilterType("payments")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "payments"
                  ? "bg-blue-600 text-white border-blue-700 shadow-2xs"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200"
              }`}
            >
              <CreditCard size={14} />
              <span>Payments ({paymentActsCount})</span>
            </button>
            <button
              onClick={() => setFilterType("stock")}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "stock"
                  ? "bg-blue-600 text-white border-blue-700 shadow-2xs"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200"
              }`}
            >
              <Package size={14} />
              <span>Stock ({stockActsCount})</span>
            </button>
          </div>
        )}

        {/* List of Activities */}
        {filteredActivities.length === 0 ? (
          <div className="card p-8 text-center border-2 border-gray-300 dark:border-gray-700 space-y-2">
            <p className="text-gray-900 dark:text-white text-base sm:text-lg font-black flex items-center justify-center gap-2">
              <ClipboardList size={22} className="text-gray-400" />
              <span>{isEmployee ? `No activities recorded yet by ${employeeName}` : t("noPayments")}</span>
            </p>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              {isEmployee
                ? "When you register students, update learner info, record fee payments, or manage school supplies, your activities will appear right here."
                : "School activities and fee collections will appear here once recorded."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {filteredActivities.slice(0, 10).map((act) => {
              let iconBg =
                "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-700";
              let iconElement = <ClipboardList size={20} className="text-blue-700 dark:text-blue-300" />;

              if (act.type === "payment") {
                iconBg =
                  "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200 dark:border-emerald-700";
                iconElement = <CreditCard size={20} className="text-emerald-700 dark:text-emerald-300" />;
              } else if (act.type === "student_register") {
                iconBg =
                  "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-700";
                iconElement = <GraduationCap size={20} className="text-blue-700 dark:text-blue-300" />;
              } else if (act.type === "student_update") {
                iconBg =
                  "bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-900/60 dark:text-purple-200 dark:border-purple-700";
                iconElement = <PenLine size={20} className="text-purple-700 dark:text-purple-300" />;
              } else if (act.type === "stock") {
                iconBg =
                  "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/60 dark:text-amber-200 dark:border-amber-700";
                iconElement = <Package size={20} className="text-amber-700 dark:text-amber-300" />;
              }

              return (
                <div
                  key={act.id}
                  onClick={() => navigate(act.link)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(act.link);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${act.title}, ${act.subtitle}`}
                  className="card flex items-center gap-3.5 sm:gap-4 p-4 border-2 border-gray-300 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer hover:shadow-md"
                >
                  {/* Distinct Icon */}
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl border-2 ${iconBg}`}
                  >
                    {iconElement}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-950 dark:text-white text-base sm:text-lg truncate">
                      {act.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {/* Action By Tag */}
                      <span className="text-xs sm:text-sm px-2.5 py-0.5 rounded-lg font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 flex items-center gap-1 shadow-2xs">
                        <User size={12} className="text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="text-gray-500 dark:text-gray-400 font-semibold">{act.actionVerb}:</span>
                        <span className="font-black text-blue-950 dark:text-blue-100">{act.performer}</span>
                      </span>

                      {/* Subtitle / Context */}
                      <span className="text-xs sm:text-sm px-2 py-0.5 rounded-lg font-semibold bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 truncate max-w-[180px]">
                        {act.subtitle}
                      </span>

                      {/* Date */}
                      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-bold flex items-center gap-1">
                        <Clock size={12} />
                        {formatDDMMYY(act.date)}
                      </span>
                    </div>
                  </div>

                  {/* Trailing Amount or Quantity badge */}
                  {act.type === "payment" && act.amount !== undefined && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Banknote size={18} className="text-emerald-700 dark:text-emerald-400" />
                      <p className="font-black text-base sm:text-lg whitespace-nowrap text-emerald-900 dark:text-emerald-300 font-mono tabular-nums">
                        ETB {act.amount.toLocaleString()}
                      </p>
                    </div>
                  )}

                  {act.type === "stock" && act.quantityAdded !== undefined && act.quantityAdded !== 0 && (
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg border ${
                          act.quantityAdded > 0
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {act.quantityAdded > 0 ? `+${act.quantityAdded}` : act.quantityAdded} {act.unit}
                      </span>
                    </div>
                  )}

                  {(act.type === "student_register" || act.type === "student_update") && act.course && (
                    <div className="shrink-0 hidden sm:block">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-1.5 capitalize">
                        {renderCourseIcon(act.course)}
                        <span>{act.course}</span>
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
