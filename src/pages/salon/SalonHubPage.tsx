import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Users,
  Package,
  BarChart2,
  PenLine,
  Scissors,
} from "lucide-react";
import { useAuthStore } from "../../stores";
import { BackButton } from "../../components/shared/BackButton";

export function SalonHubPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const isOwner = profile?.role === "owner";

  const options = [
    ...(!isOwner
      ? [
          {
            key: "write",
            label: t("writeDailyIncome"),
            icon: PenLine,
            path: "/salon/income/write",
          },
        ]
      : []),
    {
      key: "employees",
      label: t("employeeManagement"),
      icon: Users,
      path: "/salon/employees",
    },
    {
      key: "stock",
      label: t("stockManagement"),
      icon: Package,
      path: "/salon/stock",
    },
    {
      key: "history",
      label: t("report"),
      icon: BarChart2,
      path: "/salon/history",
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 sm:py-4">
      {/* Back button & Title */}
      <div className="flex items-center gap-3">
        <BackButton
          ownerTarget="/dashboard"
          salonEmployeeTarget="/employee-home"
          fallback="/dashboard"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors -ml-1"
        />
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center shrink-0 border-2 border-pink-200 dark:border-pink-700">
            <Scissors size={26} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
            {t("beautySalon")}
          </h1>
        </div>
      </div>

      {/* 2-Column Grid (Cell 2,2 empty for 3 items) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 pt-1">
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.key}
              onClick={() => navigate(opt.path)}
              className="card flex flex-col items-center justify-center gap-3 p-5 sm:p-7 border-2 border-pink-200 dark:border-pink-800/80 hover:border-pink-500 dark:hover:border-pink-400 hover:shadow-lg transition-all text-center group bg-white dark:bg-gray-800 min-h-[140px] sm:min-h-[160px]"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 border-2 border-pink-200 dark:border-pink-700">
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
