import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, ChevronRight, Users } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import Card from "../components/Card.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Alert from "../components/Alert.jsx";
import AlertBadge from "../components/AlertBadge.jsx";
import ConsultationsTrimestre from "../components/ConsultationsTrimestre.jsx";
import { getGrossessesPatiente, getMedecinAlertes, getMesPatientes, getParametresGrossesse } from "../lib/api.js";
import { calculerSemainesGrossesse, calculerTrimestre } from "../lib/grossesse.js";

// Étape 1 : liste des patientes liées au médecin, avec sélection
function ListePatientes({ liaisons, niveaux, chargement, erreur, onSelectionner }) {
  return (
    <>
      {chargement && <Card className="p-8 text-center text-wine-700/60">Chargement…</Card>}
      {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}

      {!chargement && !erreur && liaisons.length === 0 && (
        <Card className="px-6 py-12 text-center">
          <Users className="mx-auto text-rose-300" size={34} />
          <p className="mt-4 font-semibold text-wine-900">Aucune patiente liée</p>
          <p className="mt-1 text-sm text-wine-700/60">Utilisez un code d'invitation pour commencer le suivi prénatal.</p>
        </Card>
      )}

      {!chargement && !erreur && liaisons.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-line bg-blush-50/60 px-6 py-4">
            <h3 className="table-head">Dossiers patientes</h3>
          </div>
          <div className="divide-y divide-line">
            {liaisons.map((liaison) => {
              const grossesse = liaison.patiente.grossesses?.[0];
              const semaines = grossesse ? calculerSemainesGrossesse(grossesse.ddr) : null;
              return (
                <div key={liaison.id} className="flex flex-wrap items-center justify-between gap-5 px-6 py-5">
                  <div className="min-w-52"><p className="font-bold text-wine-900">{liaison.patiente.prenom} {liaison.patiente.nom}</p><p className="mt-1 text-[13px] text-wine-700/60">{liaison.patiente.user.email}</p></div>
                  <div className="flex items-center gap-2 text-sm text-wine-700"><CalendarDays size={17} className="text-rose-500" />{grossesse ? <span><strong>{semaines} SA</strong> · {calculerTrimestre(semaines)}</span> : <span>Aucune grossesse déclarée</span>}</div>
                  <div>
                    {grossesse && niveaux[liaison.patiente.id]
                      ? <AlertBadge niveau={niveaux[liaison.patiente.id]} />
                      : <span className="text-[13px] text-wine-700/35">—</span>}
                  </div>
                  <button
                    onClick={() => onSelectionner(liaison.patiente)}
                    disabled={!grossesse}
                    className="btn-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Voir les consultations <ChevronRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </>
  );
}

// Étape 2 : consultations d'une patiente sélectionnée, organisées par trimestre
function ConsultationsPatiente({ patiente, onRetour }) {
  const [grossesses, setGrossesses] = useState([]);
  const [grossesseId, setGrossesseId] = useState("");
  const [parametres, setParametres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    getGrossessesPatiente(patiente.id)
      .then((data) => {
        setGrossesses(data);
        setGrossesseId(data.find((g) => g.statut === "EN_COURS")?.id ?? data[0]?.id ?? "");
      })
      .catch((err) => setErreur(err.message || "Impossible de charger les grossesses."))
      .finally(() => setChargement(false));
  }, [patiente.id]);

  const rafraichirParametres = () => {
    if (!grossesseId) return;
    getParametresGrossesse(grossesseId)
      .then(setParametres)
      .catch((err) => setErreur(err.message || "Impossible de recharger les consultations."));
  };

  useEffect(() => {
    if (!grossesseId) return;
    getParametresGrossesse(grossesseId)
      .then(setParametres)
      .catch((err) => setErreur(err.message || "Impossible de charger les consultations."));
  }, [grossesseId]);

  const grossesse = grossesses.find((item) => item.id === grossesseId);
  const semaines = grossesse ? calculerSemainesGrossesse(grossesse.ddr) : null;

  return (
    <>
      <button type="button" onClick={onRetour} className="mb-5 inline-flex items-center gap-1 text-sm font-bold text-rose-500 hover:underline">
        <ArrowLeft size={16} /> Retour à la liste des patientes
      </button>

      {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}

      <Card className="mb-6 flex flex-wrap items-start justify-between gap-5 p-6">
        <div>
          <p className="section-kicker">Patiente suivie</p>
          <h2 className="mt-1 font-display text-2xl text-wine-900">{patiente.prenom} {patiente.nom}</h2>
        </div>
        {grossesse && (
          <div className="rounded-xl bg-blush-50 px-4 py-3">
            <p className="text-[13px] font-bold text-wine-700/50">Grossesse sélectionnée</p>
            <p className="mt-1 text-lg font-bold text-wine-900">{semaines} SA · {calculerTrimestre(semaines)}</p>
            <p className="text-[13px] text-wine-700/55">DPA : {new Date(grossesse.dpa).toLocaleDateString("fr-FR")}</p>
          </div>
        )}
      </Card>

      {chargement && <p className="py-8 text-center text-wine-700/60">Chargement…</p>}

      {!chargement && grossesses.length === 0 && (
        <Alert variant="warning">Aucune grossesse n'a encore été déclarée par cette patiente.</Alert>
      )}

      {!chargement && grossesses.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {grossesses.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setGrossesseId(item.id)}
              className={item.id === grossesseId ? "btn-primary !py-2" : "btn-soft !py-2"}
            >
              Grossesse du {new Date(item.ddr).toLocaleDateString("fr-FR")} · {item.statut.replace("_", " ")}
            </button>
          ))}
        </div>
      )}

      {!chargement && grossesseId && (
        <Card className="p-5 sm:p-6">
          <h3 className="mb-5 flex items-center gap-2 font-display text-xl text-wine-900">
            <CalendarDays size={20} className="text-rose-500" /> Consultations prénatales
          </h3>
          <ConsultationsTrimestre
            patienteId={patiente.id}
            parametres={parametres}
            ddr={grossesse?.ddr}
            grossesseId={grossesseId}
            semainesActuelles={semaines}
            onAjoutee={rafraichirParametres}
          />
        </Card>
      )}
    </>
  );
}

export default function MedecinConsultationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [liaisons, setLiaisons] = useState([]);
  const [alertes, setAlertes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [patienteSelectionnee, setPatienteSelectionnee] = useState(null);

  useEffect(() => {
    Promise.allSettled([getMesPatientes(), getMedecinAlertes()]).then(([patientes, alertesResultat]) => {
      if (patientes.status === "fulfilled") {
        const liste = patientes.value;
        setLiaisons(liste);
        const demandeId = searchParams.get("patienteId");
        const cible = liste.find((liaison) => liaison.patiente.id === demandeId);
        if (cible) setPatienteSelectionnee(cible.patiente);
      } else {
        setErreur(patientes.reason?.message || "Impossible de charger les patientes.");
      }
      if (alertesResultat.status === "fulfilled") setAlertes(alertesResultat.value);
      setChargement(false);
    });
    // La sélection initiale est voulue une seule fois, au montage de la page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const niveaux = useMemo(() => {
    const priorite = { ROUGE: 3, ORANGE: 2, VERT: 1 };
    const resultat = {};
    for (const alerte of alertes) {
      if (!alerte.lue && (priorite[alerte.niveauAlerte] ?? 0) > (priorite[resultat[alerte.patienteId]] ?? 0)) {
        resultat[alerte.patienteId] = alerte.niveauAlerte;
      }
    }
    return resultat;
  }, [alertes]);

  const selectionner = (patiente) => {
    setPatienteSelectionnee(patiente);
    setSearchParams({ patienteId: patiente.id }, { replace: true });
  };

  const quitter = () => {
    setPatienteSelectionnee(null);
    setSearchParams({}, { replace: true });
  };

  return (
    <DashboardLayout title="Consultations prénatales">
      <PageHeader
        eyebrow="Suivi CPN"
        title={patienteSelectionnee ? "Consultations de la patiente" : "Consultations prénatales"}
        description={patienteSelectionnee
          ? `Consultations enregistrées pour ${patienteSelectionnee.prenom} ${patienteSelectionnee.nom}, organisées par trimestre.`
          : "Sélectionnez une patiente pour consulter ou compléter ses consultations prénatales, organisées par trimestre."}
      />
      {patienteSelectionnee ? (
        <ConsultationsPatiente patiente={patienteSelectionnee} onRetour={quitter} />
      ) : (
        <ListePatientes
          liaisons={liaisons}
          niveaux={niveaux}
          chargement={chargement}
          erreur={erreur}
          onSelectionner={selectionner}
        />
      )}
    </DashboardLayout>
  );
}
