import { useTranslation } from "react-i18next";
import {
  Eye,
  Contrast,
  Sun,
  Moon,
  Globe,
  User,
  Check,
  Bold,
} from "lucide-react";
import {
  useAuthStore,
  useAccessibilityStore,
  useThemeStore,
  useLocaleStore,
  type TextSize,
} from "../stores";
import { BackButton } from "../components/shared/BackButton";

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { profile } = useAuthStore();
  const {
    textSize,
    highContrast,
    boldText,
    setTextSize,
    toggleHighContrast,
    setBoldText,
  } = useAccessibilityStore();
  const { theme, toggleTheme } = useThemeStore();
  const { locale, setLocale } = useLocaleStore();


  const handleToggleLocale = (newLocale: "en" | "am") => {
    setLocale(newLocale);
    i18n.changeLanguage(newLocale);
  };


  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* ── Page Header ── */}
      <div className="flex items-center gap-3">
        <BackButton
          ownerTarget="/dashboard"
          schoolEmployeeTarget="/employee-home"
          salonEmployeeTarget="/employee-home"
          fallback="/dashboard"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 transition-colors"
        />
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white tracking-tight">
            {t("settings")}
          </h1>
        </div>
      </div>

      {/* ── Vision & Text Size Card (Matching Image & Accessibility Request) ── */}
      <section
        aria-label={t("visionSettings")}
        className="card p-5 sm:p-6 border-2 border-teal-500/50 dark:border-teal-500/60 bg-white dark:bg-gray-800/90 shadow-sm rounded-2xl sm:rounded-3xl space-y-5"
      >
        {/* Card Header */}
        <div className="flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-2xl bg-teal-600 dark:bg-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Eye size={28} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 dark:text-white leading-tight">
              {t("visionSettings")}
            </h2>
          </div>
        </div>

        {/* Segmented Control [ A ] [ A+ ] [ A++ ] */}
        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {t("textSize")}
          </p>
          <div className="bg-gray-100 dark:bg-gray-900/90 p-1.5 rounded-2xl border-2 border-gray-300 dark:border-gray-700 grid grid-cols-3 gap-1.5 max-w-sm">
            {(
              [
                { id: "normal", label: "A", title: t("normalText") },
                { id: "large", label: "A+", title: t("largeText") },
                { id: "extra-large", label: "A++", title: t("extraLargeText") },
              ] as const
            ).map((opt) => {
              const isSelected = textSize === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setTextSize(opt.id as TextSize)}
                  title={opt.title}
                  aria-pressed={isSelected}
                  className={`min-h-[48px] rounded-xl font-black text-base sm:text-lg transition-all flex items-center justify-center ${
                    isSelected
                      ? "bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-gray-950 scale-100"
                      : "text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Weight Control [ Normal ] [ Bold ] */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between max-w-sm">
            <p className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {t("fontWeight")}
            </p>
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              {boldText ? t("boldWeight") : t("normalWeight")}
            </span>
          </div>
          <div className="bg-gray-100 dark:bg-gray-900/90 p-1.5 rounded-2xl border-2 border-gray-300 dark:border-gray-700 grid grid-cols-2 gap-1.5 max-w-sm">
            <button
              type="button"
              onClick={() => setBoldText(false)}
              aria-pressed={!boldText}
              className={`min-h-[48px] rounded-xl font-normal text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
                !boldText
                  ? "bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-gray-950 scale-100"
                  : "text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800"
              }`}
            >
              <span>{t("normalWeight")}</span>
            </button>
            <button
              type="button"
              onClick={() => setBoldText(true)}
              aria-pressed={boldText}
              className={`min-h-[48px] rounded-xl force-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
                boldText
                  ? "bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-gray-950 scale-100"
                  : "text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800"
              }`}
            >
              <Bold size={16} />
              <span className="force-bold">{t("boldWeight")}</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 pt-0.5">
            {t("boldTextDesc")}
          </p>
        </div>

        {/* High Contrast Toggle Button */}
        <div className="space-y-2 pt-1">
          <p className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {t("highContrast")}
          </p>

          <button
            onClick={toggleHighContrast}
            aria-pressed={highContrast}
            className={`min-h-[48px] px-5 py-2.5 rounded-xl font-black text-sm sm:text-base inline-flex items-center gap-2.5 border-2 transition-all ${
              highContrast
                ? "bg-gray-950 text-white border-white dark:bg-white dark:text-black dark:border-black shadow-md ring-2 ring-teal-500"
                : "bg-white text-gray-900 border-gray-400 hover:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:border-gray-600"
            }`}
          >
            <Contrast size={20} />
            <span>{highContrast ? t("highContrastOn") : t("highContrast")}</span>
          </button>
        </div>
      </section>

      {/* ── Theme & Appearance Card ── */}
      <section
        aria-label={t("appearance")}
        className="card p-5 sm:p-6 border-2 border-gray-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl space-y-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            {theme === "dark" ? <Moon size={24} /> : <Sun size={24} />}
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-950 dark:text-white">
              {t("appearance")}
            </h2>
            <p className="text-sm sm:text-base font-bold text-gray-600 dark:text-gray-300">
              {t("theme")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm">
          <button
            onClick={() => {
              if (theme !== "light") toggleTheme();
            }}
            aria-pressed={theme === "light"}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 border-2 transition-all ${
              theme === "light"
                ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                : "bg-white text-gray-900 border-gray-300 hover:border-gray-500 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            }`}
          >
            <Sun size={18} />
            <span>{t("lightMode")}</span>
            {theme === "light" && <Check size={16} />}
          </button>

          <button
            onClick={() => {
              if (theme !== "dark") toggleTheme();
            }}
            aria-pressed={theme === "dark"}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 border-2 transition-all ${
              theme === "dark"
                ? "bg-indigo-600 text-white border-indigo-700 shadow-sm"
                : "bg-white text-gray-900 border-gray-300 hover:border-gray-500 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            }`}
          >
            <Moon size={18} />
            <span>{t("darkMode")}</span>
            {theme === "dark" && <Check size={16} />}
          </button>
        </div>
      </section>

      {/* ── Language Card ── */}
      <section
        aria-label={t("language")}
        className="card p-5 sm:p-6 border-2 border-gray-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl space-y-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Globe size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-950 dark:text-white">
              {t("language")}
            </h2>
            <p className="text-sm sm:text-base font-bold text-gray-600 dark:text-gray-300">
              English / አማርኛ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-sm">
          <button
            onClick={() => handleToggleLocale("en")}
            aria-pressed={locale === "en"}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 border-2 transition-all ${
              locale === "en"
                ? "bg-teal-700 text-white border-teal-800 shadow-sm"
                : "bg-white text-gray-900 border-gray-300 hover:border-gray-500 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            }`}
          >
            <span>English</span>
            {locale === "en" && <Check size={16} />}
          </button>

          <button
            onClick={() => handleToggleLocale("am")}
            aria-pressed={locale === "am"}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 border-2 transition-all ${
              locale === "am"
                ? "bg-teal-700 text-white border-teal-800 shadow-sm"
                : "bg-white text-gray-900 border-gray-300 hover:border-gray-500 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
            }`}
          >
            <span>አማርኛ</span>
            {locale === "am" && <Check size={16} />}
          </button>
        </div>
      </section>

      {/* ── User & Account Info Card ── */}
      <section
        aria-label={t("accountInfo")}
        className="card p-5 sm:p-6 border-2 border-gray-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl space-y-3"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 flex items-center justify-center shrink-0">
            <User size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-950 dark:text-white">
              {t("accountInfo")}
            </h2>
            <p className="text-sm sm:text-base font-bold text-gray-600 dark:text-gray-300">
              {profile?.full_name} ({profile?.role?.replace("_", " ")})
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
