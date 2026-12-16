import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import {
  AlertTriangle, ArrowRight, Baby, BellRing, BookOpen, BookOpenText, CalendarDays,
  MessageCircle, ScrollText, ShieldCheck, TrendingUp, UserCheck, Users,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import ChartCard from "../components/ChartCard.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import StatCard from "../components/StatCard.jsx";
import Alert from "../components/Alert.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { ChartLegend, ChartTooltip } from "../components/ChartParts.jsx";
import { getAdminStatistiques } from "../lib/api.js";
import { formaterNombre } from "../lib/format.js";

const COULEURS = {
  rose: "#dc3f69",
  wine: "#5c2a3a",
  amber: "#d97706",
  emerald: "#177a52",
  sky: "#0284c7",
  red: "#dc2626",
  neutre: "#cbb8c0",
};

const NIVEAUX = {
  ROUGE: { libelle: "Critique", couleur: COULEURS.red },
  ORANGE: { libelle: "À surveiller", couleur: COULEURS.amber },
  VERT: { libelle: "Stable", couleur: COULEURS.emerald },
  NON_EVALUE: { libelle: "Non évalué", couleur: COULEURS.neutre },
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    getAdminStatistiques()
      .then(setStats)
      .catch((err) => setErreur(err?.message || "Impossible de charger les statistiques."))
      .finally(() => setChargement(false));
  }, []);

  const evolution = useMemo(() => stats?.evolution ?? [], [stats]);
  const donneesAlertes = useMemo(
    () => (stats?.alertesParNiveau ?? []).map((item) => ({
      ...item,
      libelle: NIVEAUX[item.niveau]?.libelle ?? item.niveau,
      couleur: NIVEAUX[item.niveau]?.couleur ?? COULEURS.neutre,
    })),
    [stats],
  );
  const totalAlertes = donneesAlertes.reduce((total, item) => total + item.valeur, 0);

  return (
    <AdminLayout title="Tableau de bord">
      <PageHeader
        eyebrow="Administration"
        title="Vue d'ensemble de la plateforme"
        description="Comptes, validation des médecins et activité de suivi sur l'ensemble du système."
        actions={
          <Link to="/admin/medecins" className="btn-primary">
            <UserCheck size={16} /> Valider les médecins
          </Link>
        }
      />

      {erreur && <div className="mb-5"><Alert title="Statistiques indisponibles">{erreur}</Alert></div>}

      {chargement && !stats && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[0, 1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-32" />)}
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            <Skeleton className="h-80 lg:col-span-2" />
            <Skeleton className="h-80" />
          </div>
        </div>
      )}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard label="Utilisateurs" value={formaterNombre(stats.utilisateurs?.total)} icon={Users} accent="wine" hint={`${formaterNombre(stats.utilisateurs?.admins)} administrateur(s)`} />
            <StatCard label="Médecins" value={formaterNombre(stats.utilisateurs?.medecins)} icon={UserCheck} accent="rose" hint="Comptes créés" to="/admin/utilisateurs" />
            <StatCard label="Patientes" value={formaterNombre(stats.utilisateurs?.patientes)} icon={Baby} accent="rose" hint="Comptes créés" to="/admin/utilisateurs" />
            <StatCard label="Grossesses en cours" value={formaterNombre(stats.grossessesEnCours)} icon={ShieldCheck} accent="emerald" hint="Suivis actifs" />
            <StatCard label="Alertes non lues" value={formaterNombre(stats.alertesNonLues)} icon={BellRing} accent="amber" urgent hint={`${formaterNombre(stats.alertesRouges)} signalement(s) critique(s)`} />
            <StatCard label="À valider" value={formaterNombre(stats.medecinsEnAttente)} icon={AlertTriangle} accent="red" urgent hint="Demandes de médecins" to="/admin/medecins" />
          </div>

          <section className="mt-8">
            <SectionTitle
              icon={TrendingUp}
              title="Activité de la plateforme"
              description="Inscriptions, grossesses et signalements sur les six derniers mois."
            />
            <div className="grid gap-5 lg:grid-cols-3">
              <ChartCard
                title="Évolution globale"
                subtitle="Données agrégées par mois"
                icon={TrendingUp}
                className="lg:col-span-2"
              >
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={evolution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradientComptes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COULEURS.wine} stopOpacity={0.2} />
                          <stop offset="100%" stopColor={COULEURS.wine} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradientGrossesses" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COULEURS.rose} stopOpacity={0.25} />
                          <stop offset="100%" stopColor={COULEURS.rose} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradientSignalements" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COULEURS.amber} stopOpacity={0.2} />
                          <stop offset="100%" stopColor={COULEURS.amber} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="mois" axisLine={false} tickLine={false} dy={8} />
                      <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={36} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="comptes" name="Nouveaux comptes" stroke={COULEURS.wine} strokeWidth={2.5} fill="url(#gradientComptes)" dot={{ r: 3 }} />
                      <Area type="monotone" dataKey="grossesses" name="Grossesses" stroke={COULEURS.rose} strokeWidth={2} fill="url(#gradientGrossesses)" dot={{ r: 3 }} />
                      <Area type="monotone" dataKey="signalements" name="Signalements" stroke={COULEURS.amber} strokeWidth={2} fill="url(#gradientSignalements)" dot={{ r: 3 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <ChartLegend elements={[
                  { label: "Nouveaux comptes", couleur: COULEURS.wine },
                  { label: "Grossesses", couleur: COULEURS.rose },
                  { label: "Signalements", couleur: COULEURS.amber },
                ]} />
              </ChartCard>

              <ChartCard title="Niveaux d'alerte" subtitle="Tous les signalements enregistrés" icon={BellRing}>
                <div className="relative h-[190px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={donneesAlertes} dataKey="valeur" nameKey="libelle" cx="50%" cy="50%" innerRadius={54} outerRadius={82} paddingAngle={3} stroke="none">
                        {donneesAlertes.map((entree) => <Cell key={entree.niveau} fill={entree.couleur} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-semibold text-wine-900">{formaterNombre(totalAlertes)}</span>
                    <span className="text-[13px] font-bold uppercase tracking-wide text-wine-700/50">signalements</span>
                  </div>
                </div>
                <ul className="mt-3 space-y-2">
                  {donneesAlertes.map((entree) => (
                    <li key={entree.niveau} className="flex items-center gap-2 text-[13px] text-wine-700/70">
                      <span className="h-2 w-2 rounded-full" style={{ background: entree.couleur }} />
                      <span>{entree.libelle}</span>
                      <span className="ml-auto font-extrabold text-wine-900">{formaterNombre(entree.valeur)}</span>
                    </li>
                  ))}
                </ul>
              </ChartCard>
            </div>
          </section>

          <section className="mt-8 grid gap-5 lg:grid-cols-3">
            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <UserCheck size={19} />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-wine-900">Validation des médecins</h3>
                  <p className="mt-1 text-sm text-wine-700/60">
                    {stats.medecinsEnAttente > 0
                      ? `${stats.medecinsEnAttente} demande${stats.medecinsEnAttente > 1 ? "s" : ""} en attente d'examen.`
                      : "Aucune demande en attente pour le moment."}
                  </p>
                  <Link to="/admin/medecins" className="mt-4 inline-flex items-center gap-1 text-[13px] font-extrabold text-rose-500 hover:underline">
                    Examiner les demandes <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <BellRing size={19} />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-wine-900">Vigilance alertes</h3>
                  <p className="mt-1 text-sm text-wine-700/60">
                    {formaterNombre(stats.alertesNonLues)} alerte(s) non lue(s), dont {formaterNombre(stats.alertesRouges)} critique(s).
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3 text-[13px] font-bold text-wine-700/60">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} className="text-rose-500" /> {formaterNombre(stats.rendezVousAVenir)} RDV</span>
                    <span className="inline-flex items-center gap-1.5"><MessageCircle size={14} className="text-rose-500" /> {formaterNombre(stats.messagesChatbot)} messages</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <h3 className="font-display text-base font-semibold text-wine-900">Accès rapides</h3>
              <div className="mt-4 grid grid-cols-1 gap-2">
                {[
                  ["/admin/utilisateurs", "Gérer les comptes", Users],
                  ["/admin/journal", "Journal d'activité", ScrollText],
                  ["/admin/referentiels", "Référentiels", BookOpen],
                  ["/admin/documents", "Base documentaire", BookOpenText],
                ].map(([to, label, Icon]) => (
                  <Link key={to} to={to} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-wine-700 transition hover:bg-blush-50 hover:text-rose-500">
                    <Icon size={16} className="text-rose-400" /> {label}
                    <ArrowRight size={14} className="ml-auto text-wine-700/30" />
                  </Link>
                ))}
              </div>
            </Card>
          </section>
        </>
      )}
    </AdminLayout>
  );
}
