import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuthStore } from "../../stores";

export interface BackButtonProps {
  /** Explicit fallback URL if auto-detection doesn't match or history is empty */
  fallback?: string;
  /** Explicit destination when logged in as owner */
  ownerTarget?: string;
  /** Explicit destination when logged in as school employee */
  schoolEmployeeTarget?: string;
  /** Explicit destination when logged in as salon employee */
  salonEmployeeTarget?: string;
  /** Custom onClick override */
  onClick?: () => void;
  /** Custom className styling */
  className?: string;
  /** Icon size (defaults to 22) */
  size?: number;
  /** Accessible label (defaults to 'Back') */
  ariaLabel?: string;
}

export function useBackNavigation(options: BackButtonProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useAuthStore();
  const role = profile?.role;

  return () => {
    if (options.onClick) {
      options.onClick();
      return;
    }

    const path = location.pathname;

    // ── School Employee Navigation Controller ──
    if (role === "school_employee") {
      if (options.schoolEmployeeTarget) {
        navigate(options.schoolEmployeeTarget);
        return;
      }
      // Top-level school sections return straight to their Employee Dashboard (/employee-home)
      const isTopLevelSchool =
        path.endsWith("/overdue") ||
        path.endsWith("/students") ||
        path === "/school/stock" ||
        path === "/school/history" ||
        path === "/school/employees" ||
        path === "/school";

      if (isTopLevelSchool) {
        navigate("/employee-home");
        return;
      }

      // If user came from another page within the app and has history
      if (window.history.state?.idx > 0) {
        navigate(-1);
        return;
      }

      navigate(options.fallback || "/employee-home");
      return;
    }

    // ── Salon Employee Navigation Controller ──
    if (role === "salon_employee") {
      if (options.salonEmployeeTarget) {
        navigate(options.salonEmployeeTarget);
        return;
      }
      // Top-level salon sections return straight to their Employee Dashboard (/employee-home)
      const isTopLevelSalon =
        path === "/salon/income/write" ||
        path === "/salon/stock" ||
        path === "/salon/history" ||
        path === "/salon/employees" ||
        path === "/salon";

      if (isTopLevelSalon) {
        navigate("/employee-home");
        return;
      }

      // School sections if salon employee has can_manage_school:
      if (path === "/school") {
        navigate("/employee-home");
        return;
      }

      if (window.history.state?.idx > 0) {
        navigate(-1);
        return;
      }

      navigate(options.fallback || "/employee-home");
      return;
    }

    // ── Owner Navigation Controller ──
    if (role === "owner") {
      if (options.ownerTarget) {
        navigate(options.ownerTarget);
        return;
      }
      // Top-level hubs return to Owner Dashboard (/dashboard)
      if (path === "/school" || path === "/salon" || path === "/settings") {
        navigate("/dashboard");
        return;
      }
      if (options.fallback) {
        navigate(options.fallback);
        return;
      }
      // If history exists, prefer navigate(-1)
      if (window.history.state?.idx > 0) {
        navigate(-1);
        return;
      }
      // Default to respective hub or dashboard
      if (path.startsWith("/school")) {
        navigate("/school");
        return;
      }
      if (path.startsWith("/salon")) {
        navigate("/salon");
        return;
      }
      navigate("/dashboard");
      return;
    }

    // ── Fallback for undefined/logged out ──
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate(options.fallback || "/login");
    }
  };
}

export function BackButton({
  className = "w-11 h-11 rounded-2xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors shrink-0",
  size = 22,
  ariaLabel = "Back",
  ...props
}: BackButtonProps) {
  const handleBack = useBackNavigation(props);

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={ariaLabel}
      className={className}
    >
      <ArrowLeft size={size} />
    </button>
  );
}
