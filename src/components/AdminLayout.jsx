import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, UserCheck, Users, ScrollText, BookOpen, HeartPulse, LogOut, Menu, X, ShieldCheck } from "lucide-react";
import Logo from "./Logo.jsx";
import { clearSession, getProfil } from "../lib/auth.js";
import { initiales } from "../lib/format.js";

const navItems = [
  { to: "/admin/tableau-de-bord", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/admin/medecins", label: "Médecins à valider", icon: UserCheck },
  { to: "/admin/utilisateurs", label: "Utilisateurs", icon: Users },
  { to: "/admin/journal", label: "Journal d'activité", icon: ScrollText },
  { to: "/admin/referentiels", label: "Référentiels", icon: BookOpen },
  { to: "/admin/conseils", label: "Conseils", icon: HeartPulse },
];

export default function AdminLayout({ title, children }) {
  const navigate = useNavigate();
  const profil = getProfil();
  const [menuOuvert, setMenuOuvert] = useState(false);

  const handleLogout = () => {
    clearSession();
    navigate("/admin/connexion");
  };

  return (
    <div className="flex min-h-screen bg-blush-50">
      {menuOuvert && (
        <div
          className="fixed inset-0 z-30 bg-wine-900/40 lg:hidden"
          onClick={() => setMenuOuvert(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-blush-200 bg-white px-4 py-6 transition-transform duration-200 lg:static lg:translate-x-0 ${
          menuOuvert ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <Logo />
          <button
            onClick={() => setMenuOuvert(false)}
            className="text-wine-700/60 hover:text-wine-900 lg:hidden"
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>
        <p className="mt-10 px-3 pb-2 text-[0.65rem] font-extrabold uppercase tracking-[0.16em] text-wine-700/35">
          Espace administrateur
        </p>
        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOuvert(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-rose-500 text-blush-50"
                    : "text-wine-700/70 hover:bg-blush-100 hover:text-wine-900"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mb-3 flex items-center gap-2 rounded-xl bg-blush-50 px-3 py-2.5 text-[13px] font-semibold text-wine-700/55">
          <ShieldCheck size={15} className="text-emerald-600" />
          Accès privilégié
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-wine-700/60 transition hover:bg-blush-100 hover:text-rose-500"
        >
          <LogOut size={18} />
          Se déconnecter
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-3 border-b border-blush-200 bg-white px-4 py-4 sm:px-8 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMenuOuvert(true)}
              className="text-wine-700 hover:text-wine-900 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu size={22} />
            </button>
            <h1 className="truncate font-display text-xl font-medium text-wine-900 sm:text-2xl">{title}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 text-[13px] font-extrabold text-rose-600">
              {initiales(profil?.prenom, profil?.nom)}
            </div>
            <span className="hidden text-sm font-semibold text-wine-700 sm:inline">Administrateur</span>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
