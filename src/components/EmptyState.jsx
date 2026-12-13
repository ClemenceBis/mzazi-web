import Card from "./Card.jsx";

export default function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <Card className={`flex flex-col items-center justify-center text-center ${compact ? "px-5 py-8" : "px-6 py-12"}`}>
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-100 text-rose-500">
          <Icon size={22} />
        </div>
      )}
      <p className="font-display text-lg font-semibold text-wine-900">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-wine-700/60">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
