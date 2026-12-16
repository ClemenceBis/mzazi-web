import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Skeleton from "./Skeleton.jsx";

const ACCENTS = {
  rose: { surface: "bg-rose-50 text-rose-500", bar: "bg-rose-500" },
  wine: { surface: "bg-blush-100 text-wine-700", bar: "bg-wine-700" },
  emerald: { surface: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500" },
  amber: { surface: "bg-amber-50 text-amber-600", bar: "bg-amber-500" },
  sky: { surface: "bg-sky-50 text-sky-600", bar: "bg-sky-500" },
  red: { surface: "bg-red-50 text-red-600", bar: "bg-red-500" },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  accent = "rose",
  hint,
  to,
  loading = false,
  urgent = false,
}) {
  const couleurs = ACCENTS[accent] ?? ACCENTS.rose;

  const contenu = (
    <div className="panel group relative h-full overflow-hidden p-5 transition duration-200">
      <span className={`absolute inset-x-0 top-0 h-0.5 ${couleurs.bar}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-bold uppercase tracking-wide text-wine-700/50">{label}</p>
          {loading ? (
            <Skeleton className="mt-3 h-8 w-16" />
          ) : (
            <p className={`mt-2 font-display text-3xl font-semibold leading-tight ${urgent && Number(value) > 0 ? "text-danger" : "text-wine-900"}`}>
              {value}
            </p>
          )}
        </div>
        {Icon && (
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${couleurs.surface}`}>
            <Icon size={19} />
          </span>
        )}
      </div>
      {hint && <p className="mt-2 text-[13px] leading-relaxed text-wine-700/55">{hint}</p>}
      {to && (
        <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-bold text-rose-500 opacity-0 transition group-hover:opacity-100 sm:opacity-100">
          Ouvrir <ArrowUpRight size={13} />
        </span>
      )}
    </div>
  );

  if (to) {
    return <Link to={to} className="block h-full rounded-2xl focus-visible:outline-offset-4">{contenu}</Link>;
  }
  return contenu;
}
