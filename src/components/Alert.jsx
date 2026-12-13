import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

const VARIANTS = {
  error: {
    icon: CircleAlert,
    className: "border-rose-200 bg-rose-50/80 text-rose-700",
    role: "alert",
  },
  warning: {
    icon: TriangleAlert,
    className: "border-amber-200 bg-amber-50/80 text-amber-800",
    role: "alert",
  },
  success: {
    icon: CircleCheck,
    className: "border-emerald-200 bg-emerald-50/80 text-emerald-700",
    role: "status",
  },
  info: {
    icon: Info,
    className: "border-sky-200 bg-sky-50/80 text-sky-700",
    role: "status",
  },
};

export default function Alert({ variant = "error", title, children, className = "" }) {
  const config = VARIANTS[variant] ?? VARIANTS.error;
  const Icon = config.icon;

  return (
    <div role={config.role} className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${config.className} ${className}`}>
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
