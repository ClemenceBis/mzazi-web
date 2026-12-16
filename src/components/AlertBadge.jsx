const config = {
  ROUGE: { dot: "bg-danger", text: "text-danger", bg: "bg-danger/10", ring: "ring-danger/20", label: "Alerte critique" },
  ORANGE: { dot: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50", ring: "ring-amber-100", label: "À surveiller" },
  VERT: { dot: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50", ring: "ring-emerald-100", label: "Stable" },
  NON_EVALUE: { dot: "bg-wine-700/25", text: "text-wine-700/60", bg: "bg-blush-50", ring: "ring-blush-100", label: "Non évalué" },
};

export default function AlertBadge({ niveau = "NON_EVALUE", compact = false }) {
  const c = config[niveau] ?? config.NON_EVALUE;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold ring-1 ring-inset ${c.bg} ${c.text} ${c.ring}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {compact ? niveau : c.label}
    </span>
  );
}
