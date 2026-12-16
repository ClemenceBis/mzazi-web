import { formaterNombre } from "../lib/format.js";

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 shadow-lg">
      {label && <p className="mb-1 text-[13px] font-extrabold text-wine-900">{label}</p>}
      {payload.map((entree) => (
        <p key={entree.dataKey ?? entree.name} className="flex items-center gap-2 text-[13px] text-wine-700">
          <span className="h-2 w-2 rounded-full" style={{ background: entree.color ?? entree.payload?.fill ?? "#dc3f69" }} />
          <span className="font-semibold">{entree.name}</span>
          <span className="ml-auto font-extrabold">{formaterNombre(entree.value)}</span>
        </p>
      ))}
    </div>
  );
}

export function ChartLegend({ elements }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
      {elements.map((element) => (
        <span key={element.label} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-wine-700/60">
          <span className="h-2 w-2 rounded-full" style={{ background: element.couleur }} />
          {element.label}
        </span>
      ))}
    </div>
  );
}
