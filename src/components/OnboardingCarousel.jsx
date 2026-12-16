import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";

const slides = [
  {
    title: "Un suivi centralisé",
    subtitle:
      "Retrouvez vos patientes, leurs dossiers et les indicateurs essentiels du suivi prénatal dans un seul espace.",
    badge: "Espace médecin",
  },
  {
    title: "Des alertes priorisées",
    subtitle:
      "Identifiez rapidement les signalements critiques et organisez votre prise en charge en fonction des niveaux de risque.",
    badge: "Système expert",
  },
  {
    title: "Des dossiers complets",
    subtitle:
      "Consultez et complétez les consultations prénatales, les paramètres cliniques, les examens et les mesures préventives.",
    badge: "Suivi médical",
  },
  {
    title: "Des rendez-vous planifiés",
    subtitle:
      "Planifiez une consultation depuis la fiche d'une patiente et retrouvez les prochaines échéances sur votre tableau de bord.",
    badge: "Organisation",
  },
  {
    title: "Des données protégées",
    subtitle:
      "Chaque dossier reste réservé à la patiente concernée et au médecin lié à son suivi.",
    badge: "Confidentialité",
  },
];

const AUTOPLAY_DELAY = 6000;

export default function OnboardingCarousel({ onFinish }) {
  const [active, setActive] = useState(0);
  const [enPause, setEnPause] = useState(false);
  const timerRef = useRef(null);
  const isLast = active === slides.length - 1;

  useEffect(() => {
    if (isLast || enPause) return undefined;
    timerRef.current = setTimeout(() => setActive((prev) => Math.min(prev + 1, slides.length - 1)), AUTOPLAY_DELAY);
    return () => clearTimeout(timerRef.current);
  }, [active, enPause, isLast]);

  const goTo = (index) => setActive(index);
  const next = () => setActive((prev) => Math.min(prev + 1, slides.length - 1));

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-blush-50">
      <header className="flex items-center justify-between gap-3 px-6 pt-6 sm:px-10 sm:pt-8">
        <Logo />
        <div className="flex items-center gap-4">
          <Link to="/medecin/connexion" className="text-sm font-bold text-rose-500 hover:underline">
            Connexion
          </Link>
          <button
            type="button"
            onClick={onFinish}
            className="text-sm font-semibold text-wine-700/60 transition hover:text-rose-500"
          >
            Passer
          </button>
        </div>
      </header>

      <div
        className="mx-auto mt-2 flex w-full max-w-md items-center justify-center px-8 sm:mt-4"
        onMouseEnter={() => setEnPause(true)}
        onMouseLeave={() => setEnPause(false)}
      >
        <div className="animate-float w-full overflow-hidden ">
          <img
            src="/hero-maternite.png"
            alt="Femme noire enceinte, tenant son ventre avec tendresse"
            className="h-72 w-full object-cover object-top sm:h-72"
            loading="eager"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-blush-50/70 to-transparent" />
        </div>
      </div>

      <div className="mx-auto mt-4 w-full max-w-md flex-1 overflow-hidden px-8 text-center sm:px-6">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((slide, i) => (
            <div key={slide.title} className="w-full shrink-0 px-1" aria-hidden={i !== active}>
              <span className="mb-2 inline-block rounded-full bg-rose-100 px-3 py-1 text-[13px] font-semibold text-rose-600">
                {slide.badge}
              </span>
              <h1 className="font-display text-2xl font-semibold leading-tight text-wine-900 sm:text-3xl">
                {slide.title}
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-wine-700/80 sm:text-base">
                {slide.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mb-10 mt-6 flex w-full max-w-md flex-col items-center gap-6 px-8">
        <div className="flex gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Aller à la diapositive ${i + 1}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-7 bg-rose-500" : "w-2 bg-rose-200"
              }`}
            />
          ))}
        </div>

        {isLast ? (
          <button type="button" onClick={onFinish} className="btn-primary w-full py-3.5 text-base">
            Accéder à mon espace
          </button>
        ) : (
          <button type="button" onClick={next} className="btn-soft w-full border-2 border-rose-500 py-3.5 text-base text-rose-500">
            Suivant
          </button>
        )}
      </div>
    </div>
  );
}
