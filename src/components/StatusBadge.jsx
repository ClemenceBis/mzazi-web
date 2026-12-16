const STATUTS = {
  PLANIFIE: { label: "Planifié", className: "bg-blush-100 text-wine-700" },
  CONFIRME: { label: "Confirmé", className: "bg-sky-50 text-sky-700" },
  TERMINE: { label: "Terminé", className: "bg-emerald-50 text-emerald-700" },
  ANNULE: { label: "Annulé", className: "bg-rose-50 text-rose-600 line-through" },
};

export default function StatusBadge({ statut = "PLANIFIE" }) {
  const config = STATUTS[statut] ?? { label: String(statut).replaceAll("_", " "), className: "bg-blush-100 text-wine-700" };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-bold ${config.className}`}>
      {config.label}
    </span>
  );
}
