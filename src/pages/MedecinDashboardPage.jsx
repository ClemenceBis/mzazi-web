import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  AlertTriangle, ArrowRight, Baby, BellRing, CalendarDays, ClipboardPlus,
  HeartPulse, History, ShieldAlert, TrendingUp, UserPlus, Users,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import ChartCard from "../components/ChartCard.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import StatCard from "../components/StatCard.jsx";
import Alert from "../components/Alert.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Skeleton from "../components/Skeleton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { ChartLegend, ChartTooltip } from "../components/ChartParts.jsx";
import { getMedecinStatistiques } from "../lib/api.js";
import { getProfil } from "../lib/auth.js";
import { capitaliser, formaterDateHeure, formaterHeure, formaterNombre } from "../lib/format.js";

const COULEURS = {
  rose: "#dc3f69",
  wine: "#5c2a3a",
  amber: "#d97706",
  emerald: "#177a52",
  sky: "#0284c7",
  red: "#dc2626",
  neutre: "#cbb8c0",
};

const ALERTES = {
  ROUGE: { libelle: "Critique", couleur: COULEURS.red },
  ORANGE: { libelle: "À surveiller", couleur: COULEURS.amber },
  VERT: { libelle: "Stable", couleur: COULEURS.emerald },
  NON_EVALUE: { libelle: "Non évalué", couleur: COULEURS.neutre },
};

const TRIMESTRES = [
  { cle: "T1", libelle: "1er trimestre", couleur: COULEURS.rose },
  { cle: "T2", libelle: "2e trimestre", couleur: "#f2688c" },
  { cle: "T3", libelle: "3e trimestre", couleur: COULEURS.wine },
];

const ACTIONS = {
  RDV_PLANIFIE: "Rendez-vous planifié",
  ALERTE_LUE: "Alerte marquée comme lue",
  RESULTAT_EXAMEN_AJOUTE: "Résultat d'examen ajouté",
  RESULTAT_EXAMEN_SUPPRIME: "Résultat d'examen supprimé",
  SUIVI_MATERNITE: "Suivi à la maternité mis à jour",
  COMPTE_ACTIVATION: "Statut d'un compte modifié",
  COMPTE_SUPPRESSION: "Compte supprimé",
  MEDECIN_VALIDE: "Médecin validé",
  MEDECIN_REJETE: "Médecin rejeté",
  REFERENTIEL_MODIFIE: "Référentiel modifié",
};

const formatAujourdhui = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
});

export default function MedecinDashboardPage() {
  const profil = getProfil();
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Chargement initial : les mises à jour d'état ont lieu dans les callbacks asynchrones.
  useEffect(() => {
    getMedecinStatistiques()
      .then(setDonnees)
      .catch((err) => setErreur(err?.message || "Impossible de charger le tableau de bord."))
      .finally(() => setChargement(false));
  }, []);

  const charger = useCallback(async () => {
    setErreur("");
    try {
      setDonnees(await getMedecinStatistiques());
    } catch (err) {
      setErreur(err?.message || "Impossible de charger le tableau de bord.");
    }
  }, []);

  const synthese = donnees?.synthese;
  const evolution = useMemo(() => donnees?.evolution ?? [], [donnees]);
  const prochainsRdv = useMemo(() => donnees?.prochainRendezVous ?? [], [donnees]);

  const donneesAlertes = useMemo(
    () => (donnees?.alertesParNiveau ?? []).map((item) => ({
      ...item,
      libelle: ALERTES[item.niveau]?.libelle ?? item.niveau,
      couleur: ALERTES[item.niveau]?.couleur ?? COULEURS.neutre,
    })),
    [donnees],
  );

  const donneesTrimestres = useMemo(
    () => TRIMESTRES.map((trimestre) => ({
      ...trimestre,
      valeur: donnees?.parTrimestre?.[trimestre.cle] ?? 0,
    })),
    [donnees],
  );

  const totalAlertes = donneesAlertes.reduce((total, item) => total + item.valeur, 0);

  const pointsAttention = useMemo(() => {
    const points = [];
    for (const alerte of donnees?.alertesPrioritaires ?? []) {
      const critique = alerte.niveauAlerte === "ROUGE";
      points.push({
        id: `alerte-${alerte.id}`,
        titre: `${alerte.prenom} ${alerte.nom}`.trim(),
        detail: critique ? "Alerte critique non lue" : "Signalement à surveiller",
        date: alerte.dateSignalement,
        couleur: critique ? COULEURS.red : COULEURS.amber,
        icone: ShieldAlert,
        to: alerte.patienteId ? `/medecin/patientes/${alerte.patienteId}` : "/medecin/alertes",
      });
    }

    if (synthese?.grossessesTermeProche > 0) {
      points.push({
        id: "terme-proche",
        titre: `${synthese.grossessesTermeProche} grossesse${synthese.grossessesTermeProche > 1 ? "s" : ""} à terme`,
        detail: "37 SA et plus · préparer le suivi",
        couleur: COULEURS.rose,
        icone: Baby,
        to: "/medecin/patientes",
      });
    }

    const reference = donnees?.genereLe ? new Date(donnees.genereLe).getTime() : 0;
    const limite48h = reference + 48 * 60 * 60 * 1000;
    for (const rdv of prochainsRdv) {
      if (new Date(rdv.dateRdv).getTime() <= limite48h) {
        points.push({
          id: `rdv-${rdv.id}`,
          titre: `${rdv.prenom} ${rdv.nom}`.trim(),
          detail: `Rendez-vous le ${formaterDateHeure(rdv.dateRdv)}`,
          date: rdv.dateRdv,
          couleur: COULEURS.sky,
          icone: CalendarDays,
          to: rdv.patienteId ? `/medecin/patientes/${rdv.patienteId}` : "/medecin/patientes",
        });
      }
    }

    return points.slice(0, 5);
  }, [donnees, prochainsRdv, synthese]);

  return (
    <DashboardLayout title="Tableau de bord">
      <PageHeader
        eyebrow="Vue d'ensemble"
        title={`Bonjour${profil?.prenom ? `, Dr ${profil.prenom}` : ""}`}
        description="Suivi de vos patientes, alertes et rendez-vous. Toutes les données affichées proviennent de votre activité réelle."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-wine-700/70">
            <CalendarDays size={15} className="text-rose-500" />
            {formatAujourdhui.format(new Date())}
          </span>
        }
      />

      {erreur && (
        <div className="mb-5">
          <Alert title="Tableau de bord indisponible">
            {erreur}{" "}
            <button type="button" onClick={charger} className="font-extrabold text-rose-600 underline underline-offset-2">
              Réessayer
            </button>
          </Alert>
        </div>
      )}

      {chargement && !donnees && (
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

      {donnees && (
        <>
          {/* ===== Indicateurs clés ===== */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard
              label="Patientes suivies"
              value={formaterNombre(synthese?.patientesLiees)}
              icon={Users}
              accent="rose"
              hint={`${formaterNombre(synthese?.nouvellesPatientesCeMois)} nouvelle${synthese?.nouvellesPatientesCeMois > 1 ? "s" : ""} ce mois`}
              to="/medecin/patientes"
              loading={chargement}
            />
            <StatCard
              label="Grossesses en cours"
              value={formaterNombre(synthese?.grossessesEnCours)}
              icon={HeartPulse}
              accent="wine"
              hint={`${formaterNombre(synthese?.grossessesTermeProche)} à terme proche`}
              loading={chargement}
            />
            <StatCard
              label="Alertes non lues"
              value={formaterNombre(synthese?.alertesNonLues)}
              icon={BellRing}
              accent="amber"
              urgent
              hint={`${formaterNombre(synthese?.alertesRougesNonLues)} critique${synthese?.alertesRougesNonLues > 1 ? "s" : ""}`}
              to="/medecin/alertes"
              loading={chargement}
            />
            <StatCard
              label="Rendez-vous à venir"
              value={formaterNombre(synthese?.rendezVousAVenir)}
              icon={CalendarDays}
              accent="sky"
              hint="Consultations planifiées"
              to="/medecin/patientes"
              loading={chargement}
            />
            <StatCard
              label="Consultations ce mois"
              value={formaterNombre(synthese?.consultationsCeMois)}
              icon={ClipboardPlus}
              accent="emerald"
              hint="Mesures saisies ce mois-ci"
              to="/medecin/consultations-prenatales"
              loading={chargement}
            />
            <StatCard
              label="Âge gestationnel moyen"
              value={synthese?.ageGestationnelMoyen == null ? "—" : `${synthese.ageGestationnelMoyen} SA`}
              icon={Baby}
              accent="rose"
              hint="Sur les grossesses actives"
              loading={chargement}
            />
          </div>

          {/* ===== Graphiques ===== */}
          <section className="mt-8">
            <SectionTitle
              icon={TrendingUp}
              title="Activité du suivi"
              description="Évolution sur les six derniers mois, calculée à partir des données enregistrées."
            />
            <div className="grid gap-5 lg:grid-cols-3">
              <ChartCard
                title="Tendance du suivi"
                subtitle="Nouvelles patientes, consultations et signalements par mois"
                icon={TrendingUp}
                className="lg:col-span-2"
              >
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={evolution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradientConsultations" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COULEURS.rose} stopOpacity={0.28} />
                          <stop offset="100%" stopColor={COULEURS.rose} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradientPatientes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COULEURS.wine} stopOpacity={0.18} />
                          <stop offset="100%" stopColor={COULEURS.wine} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradientAlertes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COULEURS.amber} stopOpacity={0.2} />
                          <stop offset="100%" stopColor={COULEURS.amber} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="mois" axisLine={false} tickLine={false} dy={8} />
                      <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={36} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="consultations" name="Consultations" stroke={COULEURS.rose} strokeWidth={2.5} fill="url(#gradientConsultations)" dot={{ r: 3 }} activeDot={{ r: 5 }} />
                      <Area type="monotone" dataKey="patientes" name="Nouvelles patientes" stroke={COULEURS.wine} strokeWidth={2} fill="url(#gradientPatientes)" dot={{ r: 3 }} />
                      <Area type="monotone" dataKey="alertes" name="Signalements" stroke={COULEURS.amber} strokeWidth={2} fill="url(#gradientAlertes)" dot={{ r: 3 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <ChartLegend elements={[
                  { label: "Consultations", couleur: COULEURS.rose },
                  { label: "Nouvelles patientes", couleur: COULEURS.wine },
                  { label: "Signalements", couleur: COULEURS.amber },
                ]} />
              </ChartCard>

              <ChartCard
                title="Niveaux d'alerte"
                subtitle="Répartition de tous les signalements enregistrés"
                icon={ShieldAlert}
              >
                <div className="relative h-[190px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donneesAlertes}
                        dataKey="valeur"
                        nameKey="libelle"
                        cx="50%"
                        cy="50%"
                        innerRadius={54}
                        outerRadius={82}
                        paddingAngle={3}
                        stroke="none"
                      >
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

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <ChartCard
                title="Trimestres de grossesse"
                subtitle="Répartition des grossesses actives selon l'âge gestationnel"
                icon={Baby}
              >
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={donneesTrimestres} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="libelle" axisLine={false} tickLine={false} dy={8} />
                      <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={36} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(220, 63, 105, 0.05)" }} />
                      <Bar dataKey="valeur" name="Grossesses" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {donneesTrimestres.map((entree) => <Cell key={entree.cle} fill={entree.couleur} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Consultations et signalements"
                subtitle="Comparaison mensuelle des saisies cliniques et des alertes"
                icon={ClipboardPlus}
              >
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={evolution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={4}>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="mois" axisLine={false} tickLine={false} dy={8} />
                      <YAxis axisLine={false} tickLine={false} allowDecimals={false} width={36} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(220, 63, 105, 0.05)" }} />
                      <Bar dataKey="consultations" name="Consultations" fill={COULEURS.rose} radius={[6, 6, 0, 0]} maxBarSize={26} />
                      <Bar dataKey="alertes" name="Signalements" fill={COULEURS.amber} radius={[6, 6, 0, 0]} maxBarSize={26} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ChartLegend elements={[
                  { label: "Consultations", couleur: COULEURS.rose },
                  { label: "Signalements", couleur: COULEURS.amber },
                ]} />
              </ChartCard>
            </div>
          </section>

          {/* ===== Pilotage ===== */}
          <section className="mt-8">
            <SectionTitle
              icon={AlertTriangle}
              title="Pilotage quotidien"
              description="Rendez-vous à venir, points d'attention et dernières actions."
            />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={18} className="text-rose-500" />
                    <h3 className="font-display text-base font-semibold text-wine-900">Prochains rendez-vous</h3>
                  </div>
                  <Link to="/medecin/patientes" className="inline-flex items-center gap-1 text-[13px] font-extrabold text-rose-500 hover:underline">
                    Toutes les patientes <ArrowRight size={14} />
                  </Link>
                </div>
                {prochainsRdv.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      compact
                      icon={CalendarDays}
                      title="Aucun rendez-vous à venir"
                      description="Planifiez un rendez-vous depuis la fiche d'une patiente."
                      action={<Link to="/medecin/patientes" className="btn-soft">Ouvrir les dossiers</Link>}
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-line">
                    {prochainsRdv.map((rdv) => (
                      <li key={rdv.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-blush-50/50">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-blush-100 text-rose-600">
                            <span className="text-[12px] font-extrabold uppercase leading-none">
                              {new Date(rdv.dateRdv).toLocaleDateString("fr-FR", { month: "short" })}
                            </span>
                            <span className="font-display text-base font-semibold leading-tight">
                              {new Date(rdv.dateRdv).getDate()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-wine-900">{rdv.prenom} {rdv.nom}</p>
                            <p className="truncate text-[13px] text-wine-700/55">{rdv.motif || "Consultation de suivi"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[13px] font-bold text-wine-700/70">{formaterDateHeure(rdv.dateRdv)}</span>
                          <StatusBadge statut={rdv.statut} />
                          {rdv.patienteId && (
                            <Link
                              to={`/medecin/patientes/${rdv.patienteId}`}
                              className="text-rose-500 hover:text-rose-600"
                              aria-label={`Ouvrir le dossier de ${rdv.prenom} ${rdv.nom}`}
                            >
                              <ArrowRight size={16} />
                            </Link>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <div className="space-y-5">
                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div className="flex items-center gap-2">
                      <ShieldAlert size={18} className="text-rose-500" />
                      <h3 className="font-display text-base font-semibold text-wine-900">Points d'attention</h3>
                    </div>
                    <Link to="/medecin/alertes" className="text-[13px] font-extrabold text-rose-500 hover:underline">Voir les alertes</Link>
                  </div>
                  {pointsAttention.length === 0 ? (
                    <p className="px-5 py-7 text-center text-sm text-wine-700/55">
                      Aucun point d'attention prioritaire pour le moment.
                    </p>
                  ) : (
                    <ul className="divide-y divide-line">
                      {pointsAttention.map((point) => {
                        const Icone = point.icone;
                        return (
                          <li key={point.id}>
                            <Link to={point.to} className="flex items-start gap-3 px-5 py-3 transition hover:bg-blush-50/50">
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: `${point.couleur}14`, color: point.couleur }}>
                                <Icone size={16} />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-bold text-wine-900">{point.titre}</span>
                                <span className="block text-[13px] text-wine-700/55">{point.detail}</span>
                              </span>
                              <ArrowRight size={14} className="ml-auto mt-1 shrink-0 text-wine-700/30" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>

                <Card className="overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-line px-5 py-4">
                    <History size={18} className="text-rose-500" />
                    <h3 className="font-display text-base font-semibold text-wine-900">Dernières activités</h3>
                  </div>
                  {donnees.activitesRecentes?.length === 0 ? (
                    <p className="px-5 py-7 text-center text-sm text-wine-700/55">
                      Aucune activité récente enregistrée.
                    </p>
                  ) : (
                    <ul className="divide-y divide-line">
                      {donnees.activitesRecentes?.map((activite) => (
                        <li key={activite.id} className="flex items-center gap-3 px-5 py-3">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-rose-300" />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-wine-700">
                            {ACTIONS[activite.action] ?? capitaliser(activite.action?.replaceAll("_", " ").toLowerCase())}
                          </span>
                          <span className="shrink-0 text-[13px] text-wine-700/45">{formaterHeure(activite.createdAt)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-blush-200 bg-white/60 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush-100 text-rose-500">
                <Users size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-wine-900">Gestion détaillée des patientes</p>
                <p className="text-[13px] text-wine-700/55">Recherche, filtres, dossiers médicaux et consultations prénatales.</p>
              </div>
            </div>
            <Link to="/medecin/patientes" className="btn-primary">
              <UserPlus size={16} /> Accéder à la section Patientes
            </Link>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
