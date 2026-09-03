import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  PenLine,
  BookOpen,
  Music,
  AlertTriangle,
  Banknote,
  Plus,
} from "lucide-react";
import { useAuthStore } from "../../stores";
import {
  useAllStudents,
  useOverdueStudents,
  useSchoolHistory,
} from "../../hooks/useData";
import { LoadingScreen } from "../../components/shared/Feedback";

export function SchoolDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const navigate = useNavigate();

  const { data: allStudents = [], isLoading: l1 } = useAllStudents();
  const { data: overdue = [], isLoading: l2 } = useOverdueStudents();
  const { data: allPayments = [], isLoading: l3 } = useSchoolHistory();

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
    <div className="space-y-6 max-w-lg mx-auto pb-8">
      {/* Greeting Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
        <p className="text-gray-500 text-sm">
          {t("welcomeBack")},{" "}
          <span className="font-semibold text-gray-800 text-lg">
            {profile?.full_name}
          </span>{" "}
          👋
        </p>
        <h1 className="text-2xl font-bold text-gray-800 mt-1">
          {t("schoolDashboard")}
        </h1>
      </div>

      {/* ── Overdue alert banner ── */}
      {overdue.length > 0 && (
        <button
          onClick={() => navigate("/school/computer/overdue")}
          className="card w-full flex items-center gap-4 bg-gradient-to-r from-red-50 to-red-100 border-0 border-l-4 border-red-500 shadow-sm hover:shadow-md transition-all"
        >
          <div className="bg-red-200 p-3 rounded-xl">
            <AlertTriangle className="text-red-600" size={20} />
          </div>
          <div className="flex-1 text-left">
            <p className="font-bold text-red-700">
              {overdue.length} {t("overdueStudents")}
            </p>
            <p className="text-xs text-gray-600">{t("overdueDesc")}</p>
          </div>
          <span className="text-red-500 text-sm font-bold">→</span>
        </button>
      )}

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/school/computer/students/register")}
          className="card flex flex-col items-center gap-3 py-6 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl border-0 group"
        >
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-110 transition-transform">
            <PenLine className="text-white" size={28} />
          </div>
          <p className="font-bold text-sm text-white">{t("registerStudent")}</p>
        </button>

        <button
          onClick={() => navigate("/school/history")}
          className="card flex flex-col items-center gap-3 py-6 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl border-0 group"
        >
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center transition-colors group-hover:scale-110 transition-transform">
            <Banknote className="text-white" size={28} />
          </div>
          <p className="font-bold text-sm text-white">{t("paymentHistory")}</p>
        </button>
      </div>

      {/* ── School sections ── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
          <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide">
            {t("schools")}
          </h2>
        </div>

        {/* Computer School */}
        <button
          onClick={() => navigate("/school/computer/students")}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-all border-l-4 border-blue-400 bg-gradient-to-r from-white to-blue-50/50"
        >
          <div className="bg-blue-100 p-3.5 rounded-xl">
            <BookOpen className="text-blue-600" size={24} />
          </div>
          <div className="flex-1 text-left">
            <p className="font-bold text-gray-800">{t("computerSchool")}</p>
            <p className="text-xs text-gray-500">{t("basicComputer")}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-blue-600">{computerCount}</p>
            <p className="text-xs text-gray-400">{t("students")}</p>
          </div>
        </button>

        {/* Music School */}
        <button
          onClick={() => navigate("/school/music/students")}
          className="card w-full flex items-center gap-4 hover:shadow-md transition-all border-l-4 border-purple-400 bg-gradient-to-r from-white to-purple-50/50"
        >
          <div className="bg-purple-100 p-3.5 rounded-xl">
            <Music className="text-purple-600" size={24} />
          </div>
          <div className="flex-1 text-left">
            <p className="font-bold text-gray-800">{t("musicSchool")}</p>
            <div className="flex gap-2 mt-0.5 flex-wrap">
              <span className="text-xs bg-purple-50 px-2 py-0.5 rounded-full text-purple-600">
                🎹 {keyboardCount}
              </span>
              <span className="text-xs bg-purple-50 px-2 py-0.5 rounded-full text-purple-600">
                🎸 {guitarCount}
              </span>
              <span className="text-xs bg-purple-50 px-2 py-0.5 rounded-full text-purple-600">
                🪕 {kirarCount}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-purple-600">{musicCount}</p>
            <p className="text-xs text-gray-400">{t("students")}</p>
          </div>
        </button>
      </div>

      {/* ── Recent Activity ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-green-500 rounded-full"></div>
            <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide">
              {t("recentActivity")}
            </h2>
          </div>
          <button
            onClick={() => navigate("/school/history")}
            className="flex items-center gap-1 text-xs bg-green-50 text-green-600 font-semibold px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors"
          >
            <Plus size={14} />
            {t("viewAll")}
          </button>
        </div>

        {recentPayments.length === 0 ? (
          <div className="card text-center py-10 bg-gradient-to-b from-gray-50 to-white border-2 border-dashed border-gray-200">
            <div className="text-4xl mb-3">📋</div>
            <p className="font-semibold text-gray-600">{t("noPayments")}</p>
            <p className="text-sm text-gray-400 mt-1">
              {t("noRecentPayments")}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentPayments.map((p) => (
              <div
                key={p.id}
                className="card flex items-center gap-4 py-4 px-4 cursor-pointer hover:shadow-md transition-all border-l-4 border-green-400 bg-white"
                onClick={() =>
                  navigate(`/school/computer/students/${p.student_id}`)
                }
              >
                <div className="bg-gradient-to-br from-green-100 to-green-200 p-3 rounded-xl shrink-0">
                  <Banknote size={18} className="text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">
                    {p.students?.full_name ?? "—"}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">
                      {p.payment_date}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                      {t("for")} {p.month_paid_for}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-700">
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
