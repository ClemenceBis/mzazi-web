import Card from "./Card.jsx";

export default function ChartCard({ title, subtitle, icon: Icon, action, children, className = "" }) {
  return (
    <Card className={`flex h-full flex-col p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={17} className="shrink-0 text-rose-500" />}
            <h3 className="font-display text-base font-semibold text-wine-900">{title}</h3>
          </div>
          {subtitle && <p className="mt-1 text-[13px] text-wine-700/55">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="min-h-[220px] flex-1">{children}</div>
    </Card>
  );
}
