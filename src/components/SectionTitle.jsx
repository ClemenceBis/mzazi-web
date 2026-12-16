export default function SectionTitle({ icon: Icon, title, description, action, className = "" }) {
  return (
    <div className={`mb-4 flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        <div className="flex items-center gap-2">
          {Icon && <Icon size={18} className="text-rose-500" />}
          <h3 className="font-display text-lg font-semibold text-wine-900">{title}</h3>
        </div>
        {description && <p className="mt-1 text-[13px] text-wine-700/55">{description}</p>}
      </div>
      {action}
    </div>
  );
}
