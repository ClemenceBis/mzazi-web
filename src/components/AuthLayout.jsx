import Logo from "./Logo.jsx";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-blush-50 lg:flex">
      {/* Panneau illustration — visible seulement sur grand écran */}
      <div className="hidden w-1/2 items-center justify-center bg-blush-100/60 lg:flex">
        <div className="max-w-sm px-10">
          <div className="animate-float w-full overflow-hidden">
            <img
              src="/hero-maternite.png"
              alt="Femme enceinte, tenant son ventre avec tendresse"
              className="h-[34rem] w-full object-cover object-top"
              loading="eager"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-blush-100/80 to-transparent" />
          </div>
        </div>
      </div>

      {/* Panneau formulaire */}
      <div className="flex min-h-screen w-full flex-col justify-center px-6 py-10 sm:px-10 lg:w-1/2">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-8" />
          <h1 className="font-display text-3xl font-medium text-wine-900">{title}</h1>
          {subtitle && <p className="mt-2 text-wine-700/80">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
