import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronRight, ClipboardPlus, Search, UserPlus, Users } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Alert from "../components/Alert.jsx";
import AlertBadge from "../components/AlertBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { getMedecinAlertes, getMesPatientes } from "../lib/api.js";
import { calculerSemainesGrossesse, calculerTrimestre } from "../lib/grossesse.js";
import { formaterDate } from "../lib/format.js";

const PRIORITE = { ROUGE: 3, ORANGE: 2, VERT: 1, NON_EVALUE: 0 };

export default function MedecinPatientesPage() {
  const [liaisons, setLiaisons] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [filtreAlerte, setFiltreAlerte] = useState("TOUTES");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    Promise.allSettled([getMesPatientes(), getMedecinAlertes()]).then(([patientes, alertesResultat]) => {
      if (patientes.status === "fulfilled") setLiaisons(patientes.value);
      else setErreur(patientes.reason?.message || "Impossible de charger les patientes.");
      if (alertesResultat.status === "fulfilled") setAlertes(alertesResultat.value);
      setChargement(false);
    });
  }, []);

  const niveauxParPatiente = useMemo(() => {
    const niveaux = {};
    for (const alerte of alertes) {
      const courant = niveaux[alerte.patienteId] ?? "NON_EVALUE";
      if ((PRIORITE[alerte.niveauAlerte] ?? 0) > (PRIORITE[courant] ?? 0)) {
        niveaux[alerte.patienteId] = alerte.niveauAlerte;
      }
    }
    return niveaux;
  }, [alertes]);

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase("fr-FR");
    return liaisons.filter((liaison) => {
      const patiente = liaison.patiente;
      const correspond = !terme ||
        `${patiente.prenom} ${patiente.nom}`.toLocaleLowerCase("fr-FR").includes(terme) ||
        patiente.user?.email?.toLocaleLowerCase("fr-FR").includes(terme);
      const niveau = niveauxParPatiente[patiente.id] ?? "NON_EVALUE";
      const alerteOk = filtreAlerte === "TOUTES" ||
        (filtreAlerte === "PRIORITAIRES" ? ["ROUGE", "ORANGE"].includes(niveau) : niveau === filtreAlerte);
      return correspond && alerteOk;
    });
  }, [liaisons, recherche, filtreAlerte, niveauxParPatiente]);

  return (
    <DashboardLayout title="Patientes">
      <PageHeader
        eyebrow="Dossiers de suivi"
        title="Mes patientes"
        description="Retrouvez ici toutes les patientes liées à votre compte et accédez à leur dossier médical complet."
        actions={
          <Link to="/medecin/codes-invitation" className="btn-primary">
            <UserPlus size={16} /> Inviter une patiente
          </Link>
        }
      />

      {erreur && <div className="mb-5"><Alert>{erreur}</Alert></div>}

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-wine-700/35" />
            <input
              type="search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Rechercher par nom ou e-mail…"
              className="field py-2.5 pl-10"
              aria-label="Rechercher une patiente"
            />
          </label>
          <select
            value={filtreAlerte}
            onChange={(event) => setFiltreAlerte(event.target.value)}
            className="field py-2.5 sm:w-60"
            aria-label="Filtrer par niveau d'alerte"
          >
            <option value="TOUTES">Toutes les patientes</option>
            <option value="PRIORITAIRES">Alertes prioritaires</option>
            <option value="ROUGE">Alerte critique</option>
            <option value="ORANGE">À surveiller</option>
            <option value="VERT">Stables</option>
            <option value="NON_EVALUE">Non évaluées</option>
          </select>
          <span className="shrink-0 text-sm font-bold text-wine-700/55">
            {visibles.length} résultat{visibles.length > 1 ? "s" : ""}
          </span>
        </div>
      </Card>

      {chargement && (
        <Card className="space-y-4 p-6">
          {[0, 1, 2, 3].map((ligne) => <Skeleton key={ligne} className="h-12 w-full" />)}
        </Card>
      )}

      {!chargement && visibles.length === 0 && (
        <EmptyState
          icon={Users}
          title={liaisons.length ? "Aucune patiente ne correspond" : "Aucune patiente liée"}
          description={liaisons.length
            ? "Modifiez votre recherche ou le filtre d'alerte pour élargir les résultats."
            : "Générez un code d'invitation pour commencer le suivi prénatal."}
          action={!liaisons.length && (
            <Link to="/medecin/codes-invitation" className="btn-primary">
              <UserPlus size={16} /> Générer un code
            </Link>
          )}
        />
      )}

      {!chargement && visibles.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="table-head border-b border-line bg-blush-50/60">
                  <th className="px-5 py-3">Patiente</th>
                  <th className="px-5 py-3">Grossesse</th>
                  <th className="px-5 py-3">Niveau d'alerte</th>
                  <th className="px-5 py-3">Liée depuis</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibles.map((liaison) => {
                  const grossesse = liaison.patiente.grossesses?.[0];
                  const semaines = grossesse ? calculerSemainesGrossesse(grossesse.ddr) : null;
                  const niveau = niveauxParPatiente[liaison.patiente.id] ?? "NON_EVALUE";
                  return (
                    <tr key={liaison.id} className="transition hover:bg-blush-50/60">
                      <td className="px-5 py-4">
                        <p className="font-bold text-wine-900">{liaison.patiente.prenom} {liaison.patiente.nom}</p>
                        <p className="mt-0.5 text-[13px] text-wine-700/55">{liaison.patiente.user?.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        {grossesse ? (
                          <>
                            <p className="inline-flex items-center gap-1.5 font-bold text-wine-900">
                              <CalendarDays size={14} className="text-rose-500" /> {semaines} SA
                            </p>
                            <p className="mt-0.5 text-[13px] text-wine-700/55">{calculerTrimestre(semaines)}</p>
                          </>
                        ) : (
                          <span className="text-wine-700/45">Aucune grossesse en cours</span>
                        )}
                      </td>
                      <td className="px-5 py-4"><AlertBadge niveau={niveau} /></td>
                      <td className="px-5 py-4 text-wine-700/60">{formaterDate(liaison.dateLiaison)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Link
                            to={`/medecin/consultations-prenatales?patienteId=${liaison.patiente.id}`}
                            className="btn-soft !px-3 !py-1.5 !text-[13px]"
                            title="Voir les consultations"
                          >
                            <ClipboardPlus size={14} /> CPN
                          </Link>
                          <Link
                            to={`/medecin/patientes/${liaison.patiente.id}`}
                            className="btn-primary !px-3 !py-1.5 !text-[13px]"
                          >
                            Dossier <ChevronRight size={14} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
