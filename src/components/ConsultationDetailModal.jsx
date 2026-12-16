import { X } from "lucide-react";
import AlertBadge from "./AlertBadge.jsx";
import {
  LABELS_ACCESSIBILITE,
  LABELS_DECISION_CENTRE,
  LABELS_PRESENTATION,
  LABELS_RESULTAT_TEST,
  libelle,
  ouiNon,
} from "../lib/enums.js";

function Ligne({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-blush-100 py-2 text-sm last:border-0">
      <span className="text-wine-700/60">{label}</span>
      <span className="font-semibold text-wine-900">{value ?? "Non renseigné"}</span>
    </div>
  );
}

function Groupe({ titre, children }) {
  return (
    <div>
      <h4 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-rose-500">{titre}</h4>
      <div>{children}</div>
    </div>
  );
}

export default function ConsultationDetailModal({ consultation, onFermer }) {
  if (!consultation) return null;
  const c = consultation;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-wine-900/40 p-4"
      onClick={onFermer}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="text-[13px] text-wine-700/50">Consultation du</p>
            <h3 className="font-display text-2xl text-wine-900">
              {new Date(c.dateMesure).toLocaleDateString("fr-FR")}
            </h3>
            {c.semaines != null && <p className="mt-1 text-sm text-wine-700/60">{c.semaines} SA{c.moisSemainesAccomplis && ` · noté "${c.moisSemainesAccomplis}" par le médecin`}</p>}
          </div>
          <div className="flex items-center gap-3">
            <AlertBadge niveau={c.niveauAlerte} />
            <button onClick={onFermer} className="text-wine-700/50 hover:text-wine-900" aria-label="Fermer">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <Groupe titre="Constantes maternelles">
            <Ligne label="Poids" value={c.poids ? `${c.poids} kg` : null} />
            <Ligne label="Tension artérielle" value={c.tensionSystolique ? `${c.tensionSystolique}/${c.tensionDiastolique ?? "—"} mmHg` : null} />
            <Ligne label="Glycémie" value={c.glycemie ? `${c.glycemie}` : null} />
            <Ligne label="Œdèmes" value={ouiNon(c.oedemes)} />
            <Ligne label="Mictalgie" value={ouiNon(c.mictalgie)} />
          </Groupe>

          <Groupe titre="Évaluation fœtale">
            <Ligne label="Hauteur utérine" value={c.hauteurUterine ? `${c.hauteurUterine} cm` : null} />
            <Ligne label="Bruits du cœur fœtal (BCF)" value={c.bcf} />
            <Ligne label="Mouvements fœtaux" value={c.mouvementsFoetaux} />
            <Ligne label="Présentation" value={libelle(LABELS_PRESENTATION, c.presentation)} />
          </Groupe>

          <Groupe titre="Signes d'alerte">
            <Ligne label="Pertes de sang" value={ouiNon(c.pertesSang)} />
            <Ligne label="Pertes d'eau" value={ouiNon(c.pertesEau)} />
            <Ligne label="Pertes de pus" value={ouiNon(c.pertesPus)} />
            <Ligne label="Contractions" value={ouiNon(c.contractions)} />
          </Groupe>

          <Groupe titre="Examens">
            <Ligne label="Albuminurie" value={libelle(LABELS_RESULTAT_TEST, c.albuminurie)} />
            <Ligne label="Glycosurie" value={libelle(LABELS_RESULTAT_TEST, c.glycosurie)} />
            <Ligne label="Bassin / promontoire" value={libelle(LABELS_ACCESSIBILITE, c.bassinPromontoire)} />
          </Groupe>

          <Groupe titre="Décision et suivi">
            <Ligne label="Décision du centre" value={libelle(LABELS_DECISION_CENTRE, c.decisionCentre)} />
            <Ligne label="Raison de référence" value={c.raisonReference} />
            <Ligne label="Traitement / observation" value={c.traitementObservation} />
            <Ligne label="Notes" value={c.notes} />
          </Groupe>

          <Groupe titre="Saisie">
            <Ligne label="Saisi par" value={c.saisiParUser?.email ?? "—"} />
            <Ligne label="Rôle" value={c.saisiParUser?.role} />
          </Groupe>
        </div>
      </div>
    </div>
  );
}
