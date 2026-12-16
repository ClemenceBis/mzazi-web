import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BellRing, CheckCheck, ChevronRight, ShieldAlert } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import AlertBadge from "../components/AlertBadge.jsx";
import Alert from "../components/Alert.jsx";
import { getMedecinAlertes, marquerAlerteLue } from "../lib/api.js";
import { formaterNombre } from "../lib/format.js";

const SYMPTOMES = {
  pertesSang: "Pertes de sang",
  cephaleesSeveres: "Céphalées sévères",
  troublesVisuels: "Troubles visuels",
  oedemesBrutaux: "Œdèmes brutaux",
  pertesEau: "Pertes d'eau",
  douleursAbdominales: "Douleurs abdominales",
  mouvementsFoetauxDiminues: "Mouvements fœtaux diminués",
  fievre: "Fièvre",
  dyspnee: "Dyspnée",
  contractions: "Contractions",
};

const PRIORITE = { ROUGE: 0, ORANGE: 1, VERT: 2 };

const formaterDate = (valeur) =>
  valeur ? new Date(valeur).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }) : "—";

export default function MedecinAlertesPage() {
  const [alertes, setAlertes] = useState([]);
  const [selectionneeId, setSelectionneeId] = useState(null);
  const [nonLuesSeulement, setNonLuesSeulement] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [miseAJour, setMiseAJour] = useState(null);

  useEffect(() => {
    getMedecinAlertes()
      .then((donnees) => {
        setAlertes(donnees);
        setSelectionneeId(donnees[0]?.id ?? null);
      })
      .catch((err) => setErreur(err.message || "Impossible de charger les alertes."))
      .finally(() => setChargement(false));
  }, []);

  const visibles = useMemo(() => {
    const liste = nonLuesSeulement ? alertes.filter((alerte) => !alerte.lue) : alertes;
    return [...liste].sort((a, b) => {
      const priorite = (PRIORITE[a.niveauAlerte] ?? 3) - (PRIORITE[b.niveauAlerte] ?? 3);
      return priorite || new Date(b.dateSignalement) - new Date(a.dateSignalement);
    });
  }, [alertes, nonLuesSeulement]);

  const selectionnee = visibles.find((alerte) => alerte.id === selectionneeId) ?? visibles[0] ?? null;

  const marquerLue = async (alerte) => {
    setMiseAJour(alerte.id);
    setErreur("");
    setSucces("");
    try {
      await marquerAlerteLue(alerte.id);
      setAlertes((anciennes) =>
        anciennes.map((item) => (item.id === alerte.id ? { ...item, lue: true } : item)),
      );
      setSucces("Alerte marquée comme lue.");
    } catch (err) {
      setErreur(err.message || "Impossible de marquer l'alerte comme lue.");
    } finally {
      setMiseAJour(null);
    }
  };

  return (
    <DashboardLayout title="Alertes patientes">
      <PageHeader
        eyebrow="Vigilance"
        title="Alertes patientes"
        description="Signalements transmis par les patientes, classés par niveau de priorité par le système expert."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-wine-700/70">
            <BellRing size={15} className="text-rose-500" />
            {formaterNombre(alertes.filter((alerte) => !alerte.lue).length)} non lue(s)
          </span>
        }
      />

      {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}
      {succes && <div className="mb-4"><Alert variant="success">{succes}</Alert></div>}

      <div className="mb-5 inline-flex rounded-full border border-line bg-white p-1">
        {[
          [false, "Toutes les alertes"],
          [true, "Non lues uniquement"],
        ].map(([valeur, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => setNonLuesSeulement(valeur)}
            className={`rounded-full px-4 py-2 text-[13px] font-extrabold transition ${
              nonLuesSeulement === valeur ? "bg-rose-500 text-white" : "text-wine-700/60 hover:text-rose-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {chargement && <Card className="p-8 text-center text-wine-700/60">Chargement des alertes…</Card>}

      {!chargement && visibles.length === 0 && (
        <Card className="px-6 py-10 text-center text-wine-700/60">
          <BellRing size={24} className="mx-auto mb-3 text-rose-300" />
          Aucune alerte {nonLuesSeulement ? "non lue" : "pour l'instant"}.
        </Card>
      )}

      {!chargement && visibles.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="space-y-3">
            {visibles.map((alerte) => (
              <button
                key={alerte.id}
                onClick={() => setSelectionneeId(alerte.id)}
                className={`panel w-full p-4 text-left transition hover:border-rose-300 ${
                  selectionnee?.id === alerte.id ? "border-2 border-rose-400" : "border-2 border-transparent"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-wine-900">{alerte.prenom} {alerte.nom}</p>
                  <AlertBadge niveau={alerte.niveauAlerte} />
                </div>
                <p className="mt-1 text-[13px] text-wine-700/50">{formaterDate(alerte.dateSignalement)}</p>
                <p className="mt-2 line-clamp-2 text-sm text-wine-700/70">{alerte.detailAlerte || "Aucun détail transmis."}</p>
                <div className="mt-2 flex items-center gap-2 text-[13px] font-semibold">
                  <span className={alerte.lue ? "text-wine-700/40" : "text-rose-500"}>
                    {alerte.lue ? "Lue" : "Non lue"}
                  </span>
                  <ChevronRight size={14} className="ml-auto text-rose-400" />
                </div>
              </button>
            ))}
          </div>

          {selectionnee && (
            <section className="panel sticky top-6 h-fit p-6">
              {selectionnee.niveauAlerte === "ROUGE" && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-600">
                  <ShieldAlert size={20} className="shrink-0" />
                  Alerte critique : contactez la patiente immédiatement et orientez-la vers une prise en charge urgente.
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-medium text-wine-900">
                  {selectionnee.prenom} {selectionnee.nom}
                </h2>
                <AlertBadge niveau={selectionnee.niveauAlerte} />
              </div>
              <p className="mt-1 text-sm text-wine-700/60">Signalée le {formaterDate(selectionnee.dateSignalement)}</p>
              <Link
                to={`/medecin/patientes/${selectionnee.patienteId}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-rose-500 hover:underline"
              >
                Ouvrir la fiche patiente <ChevronRight size={15} />
              </Link>

              <div className="mt-6">
                <h3 className="text-[13px] font-bold uppercase tracking-wide text-wine-700/50">Symptômes déclarés</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {Object.entries(SYMPTOMES).map(([cle, label]) => (
                    <li
                      key={cle}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${
                        selectionnee.symptomes?.[cle] ? "bg-rose-50 font-semibold text-rose-600" : "bg-blush-50 text-wine-700/50"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${selectionnee.symptomes?.[cle] ? "bg-rose-500" : "bg-wine-700/20"}`} />
                      {label} : {selectionnee.symptomes?.[cle] ? "oui" : "non"}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <h3 className="text-[13px] font-bold uppercase tracking-wide text-wine-700/50">Explication du système expert</h3>
                <p className="mt-2 rounded-xl bg-blush-50 p-4 text-sm leading-relaxed text-wine-700">
                  {selectionnee.detailAlerte || "Aucune explication détaillée n'a été transmise."}
                </p>
              </div>

              <button
                onClick={() => marquerLue(selectionnee)}
                disabled={selectionnee.lue || miseAJour === selectionnee.id}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-50"
              >
                <CheckCheck size={16} />
                {selectionnee.lue ? "Alerte déjà lue" : miseAJour === selectionnee.id ? "Mise à jour…" : "Marquer comme lue"}
              </button>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
