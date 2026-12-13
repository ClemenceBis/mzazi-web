export default function Logo({ className = "", showWordmark = true }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" role="img" aria-label="Logo Mzazi">
        <circle cx="32" cy="32" r="32" fill="var(--color-rose-500)" />
        {/* Silhouette simplifiée: tête + ventre arrondi, en négatif blanc */}
        <circle cx="32" cy="22" r="10" fill="var(--color-blush-50)" />
        <path
          d="M20 30
             C20 30 25 27 32 27
             C39 27 44 30 44 30
             C50 36 50 48 44 52
             C38 55 26 55 20 52
             C14 48 14 36 20 30 Z"
          fill="var(--color-blush-50)"
        />
        <circle cx="32" cy="41" r="7" fill="var(--color-rose-500)" opacity="0.35" />
      </svg>
      {showWordmark && (
        <span className="font-display text-xl font-medium tracking-tight text-wine-700">
          Mzazi
        </span>
      )}
    </div>
  );
}
