import React from "react";
import { AlertTriangle, ShieldAlert, Info } from "lucide-react";

interface SafetyBannerProps {
  variant?: "critical" | "warning" | "educational";
  title: string;
  children: React.ReactNode;
}

export const SafetyBanner: React.FC<SafetyBannerProps> = ({
  variant = "warning",
  title,
  children,
}) => {
  const styles = {
    critical: {
      wrap: "bg-red-950/60 border-red-500/60 text-red-100",
      icon: <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />,
      title: "text-red-300",
    },
    warning: {
      wrap: "bg-amber-950/45 border-yellow-500/40 text-amber-100",
      icon: <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />,
      title: "text-yellow-300",
    },
    educational: {
      wrap: "bg-sky-950/40 border-sky-500/35 text-sky-100",
      icon: <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />,
      title: "text-sky-300",
    },
  }[variant];

  return (
    <div className={`rounded-xl border p-3.5 sm:p-4 flex gap-3 text-sm leading-relaxed ${styles.wrap}`}>
      {styles.icon}
      <div className="space-y-1">
        <p className={`font-semibold tracking-tight ${styles.title}`}>{title}</p>
        <div className="text-xs sm:text-sm opacity-95">{children}</div>
      </div>
    </div>
  );
};
