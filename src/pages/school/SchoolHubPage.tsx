import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Users,
  GraduationCap,
  Package,
  BarChart2,
  ArrowLeft,
} from "lucide-react";
import { useAuthStore } from "../../stores";

export function SchoolHubPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { profile } = useAuthStore();

  const options = [
    {
      key: "employees",
      label: t("employeeManagement"),
      icon: Users,
      path: "/school/employees",
    },
    {
      key: "students",
      label: t("studentManagement"),
      icon: GraduationCap,
      path: "/school/students",
    },
    {
      key: "stock",
      label: t("schoolStockSupplies"),
      icon: Package,
      path: "/school/stock",
    },
    {
      key: "history",
      label: t("report"),
      icon: BarChart2,
      path: "/school/history",
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 sm:py-4">
      {/* Back button & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(profile?.role === 'owner' ? '/dashboard' : '/employee-home')}
          aria-label={t("back")}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors -ml-1"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 border-2 border-blue-200 dark:border-blue-700">
            <GraduationCap size={26} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
            {t("yabokSchool")}
          </h1>
        </div>
      </div>

      {/* 4 Options in Grid Form */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 pt-1">
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.key}
              onClick={() => navigate(opt.path)}
              className="card flex flex-col items-center justify-center gap-3 p-5 sm:p-7 border-2 border-blue-200 dark:border-blue-800/80 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all text-center group bg-white dark:bg-gray-800 min-h-[140px] sm:min-h-[160px]"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 border-2 border-blue-200 dark:border-blue-700">
                <Icon size={30} />
              </div>
              <span className="font-black text-base sm:text-lg text-gray-950 dark:text-white leading-tight">
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
