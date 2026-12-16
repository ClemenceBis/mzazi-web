import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Eye, Plus, Save, Stethoscope } from "lucide-react";
import AlertBadge from "./AlertBadge.jsx";
import ConsultationDetailModal from "./ConsultationDetailModal.jsx";
import { TRIMESTRES, grouperParTrimestre } from "../lib/grossesse.js";
import {
  creerParametreGrossesse,
  creerResultatExamen,
  getAntecedents,
  saveAntecedents,
  supprimerResultatExamen,
} from "../lib/api.js";
import { LABELS_ACCESSIBILITE, LABELS_DECISION_CENTRE, LABELS_PRESENTATION, LABELS_RESULTAT_TEST } from "../lib/enums.js";

const consultationVide = {
  dateMesure: new Date().toISOString().slice(0, 10),
  moisSemainesAccomplis: "",
  poids: "",
  tensionSystolique: "",
  tensionDiastolique: "",
  glycemie: "",
  hauteurUterine: "",
  mouvementsFoetaux: "",
  bcf: "",
  presentation: "",
  pertesSang: false,
  pertesEau: false,
  pertesPus: false,
  oedemes: false,
  albuminurie: "NON_TESTE",
  glycosurie: "NON_TESTE",
  mictalgie: false,
  contractions: false,
  bassinPromontoire: "NON_EVALUE",
  decisionCentre: "",
  raisonReference: "",
  traitementObservation: "",
  notes: "",
};

/* ------------------------------------------------------------------ */
/* Antécédents médicaux : structure compacte réutilisée par l'étape 1 */
/* ------------------------------------------------------------------ */

const antecedentsVides = {
  tuberculose: false,
  hypertension: false,
  pathologieCardiaque: false,
  diabete: false,
  hemoglobinopathie: false,
  mutilationGenitale: false,
  istVihSida: "NON_TESTE",
  autresProblemes: "",
  cesarienne: false,
  cerclage: false,
  fibromeUterin: false,
  fractureBassin: false,
  parite: "",
  gestite: "",
  enfantsVivants: "",
  nombreAvortements: "",
  avortement1erTrimestre: false,
  primipareAgeRisque: false,
  dateDernierAccouchement: "",
  intervalleMoins2Ans: false,
  dystocieDernierAccouchement: false,
  poidsNaissancePlusEleveKg: "",
  dernierEnfantPremature: false,
  dernierEnfantPostMature: false,
  dernierEnfantMortNe: false,
  dernierEnfantDecesAvant7Jours: false,
  complicationsPostPartum: "",
  traitementSterilite: "",
};

const CHAMPS_NUMERIQUES_ANTECEDENTS = new Set([
  "parite",
  "gestite",
  "enfantsVivants",
  "nombreAvortements",
  "poidsNaissancePlusEleveKg",
]);

const ANTECEDENTS_MEDICAUX = [
  ["tuberculose", "Tuberculose"],
  ["hypertension", "Hypertension"],
  ["pathologieCardiaque", "Pathologie cardiaque"],
  ["diabete", "Diabète"],
  ["hemoglobinopathie", "Hémoglobinopathie"],
  ["mutilationGenitale", "Mutilation génitale"],
];

const ANTECEDENTS_CHIRURGICAUX = [
  ["cesarienne", "Césarienne antérieure"],
  ["cerclage", "Cerclage"],
  ["fibromeUterin", "Fibrome utérin"],
  ["fractureBassin", "Fracture du bassin"],
];

const ANTECEDENTS_OBSTETRICAUX = [
  ["avortement1erTrimestre", "Avortement au 1er trimestre"],
  ["primipareAgeRisque", "Primipare à risque"],
  ["intervalleMoins2Ans", "Intervalle inférieur à 2 ans"],
  ["dystocieDernierAccouchement", "Dystocie au dernier accouchement"],
  ["dernierEnfantPremature", "Dernier enfant prématuré"],
  ["dernierEnfantPostMature", "Dernier enfant post-mature"],
  ["dernierEnfantMortNe", "Dernier enfant mort-né"],
  ["dernierEnfantDecesAvant7Jours", "Décès avant 7 jours"],
];

const LABELS_IST = { NEGATIF: "Négatif", POSITIF: "Positif", NON_TESTE: "Non testé" };

function normaliserAntecedents(data) {
  if (!data) return null;
  const resultat = { ...antecedentsVides };
  for (const cle of Object.keys(antecedentsVides)) {
    if (data[cle] !== undefined && data[cle] !== null) resultat[cle] = data[cle];
  }
  if (resultat.dateDernierAccouchement) {
    resultat.dateDernierAccouchement = String(resultat.dateDernierAccouchement).slice(0, 10);
  }
  return resultat;
}

// Ne transmet que les champs connus du modèle, en convertissant les nombres
// et les valeurs vides pour que Prisma n'ait jamais à recevoir de champ inconnu.
function payloadAntecedents(antecedents) {
  const donnees = {};
  for (const cle of Object.keys(antecedentsVides)) {
    const valeur = antecedents[cle];
    if (valeur === "") {
      donnees[cle] = null;
    } else if (CHAMPS_NUMERIQUES_ANTECEDENTS.has(cle)) {
      donnees[cle] = Number(valeur);
    } else {
      donnees[cle] = valeur;
    }
  }
  return donnees;
}

function ResumeAntecedents({ antecedents }) {
  const problemes = [...ANTECEDENTS_MEDICAUX, ...ANTECEDENTS_CHIRURGICAUX]
    .filter(([cle]) => antecedents[cle])
    .map(([, label]) => label);

  const obstetricaux = [];
  if (antecedents.gestite !== "" && antecedents.gestite != null) obstetricaux.push(`Gestité ${antecedents.gestite}`);
  if (antecedents.parite !== "" && antecedents.parite != null) obstetricaux.push(`Parité ${antecedents.parite}`);
  if (antecedents.enfantsVivants !== "" && antecedents.enfantsVivants != null) {
    obstetricaux.push(`${antecedents.enfantsVivants} enfant(s) vivant(s)`);
  }
  if (antecedents.nombreAvortements !== "" && antecedents.nombreAvortements != null && Number(antecedents.nombreAvortements) > 0) {
    obstetricaux.push(`${antecedents.nombreAvortements} avortement(s)`);
  }
  for (const [cle, label] of ANTECEDENTS_OBSTETRICAUX) {
    if (antecedents[cle]) obstetricaux.push(label);
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1 text-[13px] font-bold uppercase tracking-wide text-wine-700/60">Médicaux et chirurgicaux</p>
        {problemes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {problemes.map((label) => (
              <span key={label} className="rounded-full bg-rose-50 px-3 py-1 text-[13px] font-semibold text-rose-600">{label}</span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-wine-700/60">Aucun antécédent médical ou chirurgical particulier.</p>
        )}
      </div>

      <div>
        <p className="mb-1 text-[13px] font-bold uppercase tracking-wide text-wine-700/60">Obstétricaux</p>
        {obstetricaux.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {obstetricaux.map((label) => (
              <span key={label} className="rounded-full bg-blush-100 px-3 py-1 text-[13px] font-semibold text-wine-700">{label}</span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-wine-700/60">Aucun antécédent obstétrical renseigné.</p>
        )}
      </div>

      <div className="grid gap-2 text-sm text-wine-700/80 sm:grid-cols-2">
        <p><span className="font-bold text-wine-900">IST / VIH :</span> {LABELS_IST[antecedents.istVihSida] ?? "Non testé"}</p>
        {antecedents.dateDernierAccouchement && (
          <p><span className="font-bold text-wine-900">Dernier accouchement :</span> {new Date(`${antecedents.dateDernierAccouchement}T12:00:00`).toLocaleDateString("fr-FR")}</p>
        )}
        {antecedents.autresProblemes && (
          <p className="sm:col-span-2"><span className="font-bold text-wine-900">Autres problèmes :</span> {antecedents.autresProblemes}</p>
        )}
        {antecedents.complicationsPostPartum && (
          <p className="sm:col-span-2"><span className="font-bold text-wine-900">Complications post-partum :</span> {antecedents.complicationsPostPartum}</p>
        )}
      </div>
    </div>
  );
}

function resumeAntecedentsTexte(antecedents) {
  if (!antecedents) return "Aucun antécédent renseigné.";
  const problemes = [...ANTECEDENTS_MEDICAUX, ...ANTECEDENTS_CHIRURGICAUX]
    .filter(([cle]) => antecedents[cle])
    .map(([, label]) => label);
  const details = [];
  if (antecedents.gestite !== "" && antecedents.gestite != null) details.push(`gestité ${antecedents.gestite}`);
  if (antecedents.parite !== "" && antecedents.parite != null) details.push(`parité ${antecedents.parite}`);
  if (antecedents.istVihSida && antecedents.istVihSida !== "NON_TESTE") {
    details.push(`IST/VIH ${LABELS_IST[antecedents.istVihSida]?.toLowerCase() ?? ""}`.trim());
  }
  return [...problemes, ...details].join(" · ") || "Aucun antécédent médical particulier.";
}

/* ------------------------------------------------------------------ */
/* Petits champs de formulaire                                         */
/* ------------------------------------------------------------------ */

function ChampCompact({ label, value, onChange, type = "text", ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-bold text-wine-700/70">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400"
        {...props}
      />
    </label>
  );
}

function SelectCompact({ label, value, onChange, options, placeholder = "Non renseigné" }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-bold text-wine-700/70">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400"
      >
        <option value="">{placeholder}</option>
        {Object.entries(options).map(([v, texte]) => (
          <option key={v} value={v}>{texte}</option>
        ))}
      </select>
    </label>
  );
}

function TexteLong({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-bold text-wine-700/70">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400"
      />
    </label>
  );
}

function CaseCompact({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm text-wine-700">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-rose-500"
      />
      {label}
    </label>
  );
}

function LigneConsultation({ item, onVoirDetail }) {
  return (
    <button
      onClick={() => onVoirDetail(item)}
      className="flex w-full items-center justify-between rounded-xl bg-blush-50 px-4 py-3 text-left transition hover:bg-blush-100"
    >
      <div>
        <p className="font-bold text-wine-900">
          {new Date(item.dateMesure).toLocaleDateString("fr-FR")}
          {item.semaines != null && <span className="ml-2 text-[13px] font-normal text-wine-700/50">{item.semaines} SA</span>}
        </p>
        <p className="text-[13px] text-wine-700/60">
          {item.poids && `${item.poids} kg`}
          {item.tensionSystolique && ` · ${item.tensionSystolique}/${item.tensionDiastolique ?? "—"} mmHg`}
          {item.bcf && ` · BCF ${item.bcf}`}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <AlertBadge niveau={item.niveauAlerte} />
        <span className="inline-flex items-center gap-1 text-[13px] font-bold text-rose-500">
          <Eye size={14} /> Détails
        </span>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Étape 1 — Antécédents (EP 2 et 3, EA 3.1)                           */
/* ------------------------------------------------------------------ */

function FormulaireAntecedents({ patienteId, initial, onEnregistres, onAnnuler }) {
  const [form, setForm] = useState(() => normaliserAntecedents(initial) ?? { ...antecedentsVides });
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const champ = (cle) => (valeur) => setForm((old) => ({ ...old, [cle]: valeur }));

  const enregistrer = async () => {
    setErreur("");
    const nombresInvalides = [...CHAMPS_NUMERIQUES_ANTECEDENTS].some((cle) => {
      if (form[cle] === "") return false;
      const valeur = Number(form[cle]);
      return !Number.isFinite(valeur) || valeur < 0 || !Number.isInteger(valeur);
    });
    if (nombresInvalides) {
      setErreur("Les nombres d'antécédents obstétricaux doivent être des entiers positifs.");
      return;
    }

    setEnCours(true);
    try {
      const enregistres = await saveAntecedents(patienteId, payloadAntecedents(form));
      onEnregistres(normaliserAntecedents(enregistres) ?? form);
    } catch (err) {
      setErreur(err.message || "Impossible d'enregistrer les antécédents.");
    } finally {
      setEnCours(false);
    }
  };

  return (
    <div className="rounded-xl border border-blush-200 bg-white p-4">
      {erreur && <p className="mb-3 text-[13px] font-semibold text-rose-500">{erreur}</p>}

      <h5 className="mb-2 text-[13px] font-bold uppercase tracking-wide text-rose-500">Antécédents médicaux</h5>
      <div className="grid gap-2 sm:grid-cols-2">
        {ANTECEDENTS_MEDICAUX.map(([cle, label]) => (
          <CaseCompact key={cle} label={label} checked={form[cle]} onChange={champ(cle)} />
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <SelectCompact label="IST / VIH / SIDA" value={form.istVihSida} onChange={champ("istVihSida")} options={LABELS_IST} placeholder="Non testé" />
        <ChampCompact label="Autres problèmes" value={form.autresProblemes} onChange={champ("autresProblemes")} />
      </div>

      <h5 className="mb-2 mt-5 text-[13px] font-bold uppercase tracking-wide text-rose-500">Antécédents chirurgicaux</h5>
      <div className="grid gap-2 sm:grid-cols-2">
        {ANTECEDENTS_CHIRURGICAUX.map(([cle, label]) => (
          <CaseCompact key={cle} label={label} checked={form[cle]} onChange={champ(cle)} />
        ))}
      </div>

      <h5 className="mb-2 mt-5 text-[13px] font-bold uppercase tracking-wide text-rose-500">Antécédents obstétricaux</h5>
      <div className="grid gap-3 sm:grid-cols-4">
        <ChampCompact label="Gestité" type="number" min="0" step="1" value={form.gestite} onChange={champ("gestite")} />
        <ChampCompact label="Parité" type="number" min="0" step="1" value={form.parite} onChange={champ("parite")} />
        <ChampCompact label="Enfants vivants" type="number" min="0" step="1" value={form.enfantsVivants} onChange={champ("enfantsVivants")} />
        <ChampCompact label="Avortements" type="number" min="0" step="1" value={form.nombreAvortements} onChange={champ("nombreAvortements")} />
        <ChampCompact label="Dernier accouchement" type="date" value={form.dateDernierAccouchement} onChange={champ("dateDernierAccouchement")} />
        <ChampCompact label="Poids naissance le plus élevé (kg)" type="number" min="0" step="0.1" value={form.poidsNaissancePlusEleveKg} onChange={champ("poidsNaissancePlusEleveKg")} />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {ANTECEDENTS_OBSTETRICAUX.map(([cle, label]) => (
          <CaseCompact key={cle} label={label} checked={form[cle]} onChange={champ(cle)} />
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <ChampCompact label="Complications post-partum" value={form.complicationsPostPartum} onChange={champ("complicationsPostPartum")} />
        <ChampCompact label="Traitement de stérilité" value={form.traitementSterilite} onChange={champ("traitementSterilite")} />
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={enregistrer}
          disabled={enCours}
          className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-rose-600 disabled:opacity-60"
        >
          <Save size={14} /> {enCours ? "Enregistrement…" : "Enregistrer les antécédents et poursuivre"}
        </button>
        <button onClick={onAnnuler} className="rounded-full px-4 py-2 text-[13px] font-bold text-wine-700/60 hover:text-wine-900">
          {initial ? "Annuler la mise à jour" : "Annuler la consultation"}
        </button>
      </div>
    </div>
  );
}

function EtapeAntecedents({ patienteId, antecedents, chargement, erreurChargement, onEnregistres, onPoursuivre, onAnnuler }) {
  const [modifier, setModifier] = useState(false);

  if (chargement) {
    return <p className="py-6 text-center text-sm text-wine-700/60">Chargement des antécédents de la patiente…</p>;
  }
  if (erreurChargement) {
    return <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{erreurChargement}</p>;
  }

  if (!antecedents || modifier) {
    return (
      <div className="space-y-3">
        {!antecedents && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm font-bold text-amber-800">Aucun antécédent enregistré</p>
            <p className="mt-1 text-sm text-amber-800/80">
              La fiche de cette patiente ne contient pas encore d'antécédents. Saisissez-les avant de poursuivre la consultation.
            </p>
          </div>
        )}
        <FormulaireAntecedents
          patienteId={patienteId}
          initial={antecedents}
          onEnregistres={(enregistres) => {
            onEnregistres(enregistres);
            if (antecedents) {
              setModifier(false);
            } else {
              // EA 3.1 : une fois les antécédents créés, on revient directement
              // à la saisie de la consultation (étape 4 du cas d'utilisation).
              onPoursuivre();
            }
          }}
          onAnnuler={antecedents ? () => setModifier(false) : onAnnuler}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-blush-50 px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-bold text-wine-900">
          <Stethoscope size={16} className="text-rose-500" /> Antécédents connus de la patiente
        </p>
        <p className="mt-1 text-[13px] text-wine-700/60">
          Vérifiez ces informations avant de saisir les constantes de la consultation.
        </p>
      </div>
      <ResumeAntecedents antecedents={antecedents} />
      <div className="flex flex-wrap gap-2 pt-1">
        <button onClick={onPoursuivre} className="rounded-full bg-rose-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-rose-600">
          Poursuivre la consultation
        </button>
        <button onClick={() => setModifier(true)} className="rounded-full bg-blush-100 px-4 py-2 text-[13px] font-bold text-wine-700 transition hover:bg-blush-200">
          Mettre à jour les antécédents
        </button>
        <button onClick={onAnnuler} className="rounded-full px-4 py-2 text-[13px] font-bold text-wine-700/60 hover:text-wine-900">
          Annuler
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Étape 2 — Formulaire de consultation (EP 4 à 7)                     */
/* ------------------------------------------------------------------ */

const LIMITES_NUMERIQUES = [
  ["poids", "Le poids", 20, 250],
  ["tensionSystolique", "La tension systolique", 60, 260],
  ["tensionDiastolique", "La tension diastolique", 30, 180],
  ["glycemie", "La glycémie", 0.2, 6],
  ["hauteurUterine", "La hauteur utérine", 5, 60],
];

function validerConsultation(nouvelle) {
  if (!nouvelle.dateMesure) return "La date de la consultation est obligatoire.";

  const date = new Date(`${nouvelle.dateMesure}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "La date de la consultation est invalide.";
  const finDuJour = new Date();
  finDuJour.setHours(23, 59, 59, 999);
  if (date > finDuJour) return "La date de la consultation ne peut pas être dans le futur.";

  if (nouvelle.tensionSystolique && !nouvelle.tensionDiastolique) return "Renseignez aussi la tension diastolique.";
  if (!nouvelle.tensionSystolique && nouvelle.tensionDiastolique) return "Renseignez aussi la tension systolique.";

  for (const [cle, label, min, max] of LIMITES_NUMERIQUES) {
    if (nouvelle[cle] === "" || nouvelle[cle] == null) continue;
    const valeur = Number(nouvelle[cle]);
    if (!Number.isFinite(valeur) || valeur < min || valeur > max) {
      return `${label} doit être comprise entre ${min} et ${max}.`;
    }
  }

  const auMoinsUneDonnee = [
    "poids",
    "tensionSystolique",
    "tensionDiastolique",
    "glycemie",
    "hauteurUterine",
    "bcf",
    "mouvementsFoetaux",
    "traitementObservation",
    "notes",
  ].some((cle) => String(nouvelle[cle] ?? "").trim() !== "");

  if (!auMoinsUneDonnee) {
    return "Renseignez au moins une constante, une observation ou une recommandation avant d'enregistrer.";
  }
  return "";
}

function FormulaireConsultation({ antecedents, enCours, erreur, onEnregistrer, onAnnuler }) {
  const [nouvelle, setNouvelle] = useState(consultationVide);
  const [erreurValidation, setErreurValidation] = useState("");
  const champ = (cle) => (valeur) => setNouvelle((old) => ({ ...old, [cle]: valeur }));

  const enregistrer = () => {
    const message = validerConsultation(nouvelle);
    if (message) {
      setErreurValidation(message);
      return;
    }
    setErreurValidation("");
    onEnregistrer(nouvelle);
  };

  return (
    <div className="rounded-xl border border-blush-200 bg-white p-4">
      <div className="mb-3 rounded-lg bg-blush-50 px-3 py-2">
        <p className="text-[13px] font-bold uppercase tracking-wide text-wine-700/60">Antécédents de la patiente</p>
        <p className="mt-1 text-sm text-wine-700">{resumeAntecedentsTexte(antecedents)}</p>
      </div>

      {(erreurValidation || erreur) && (
        <p className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-[13px] font-semibold text-rose-600">{erreurValidation || erreur}</p>
      )}

      <h5 className="mb-2 text-[13px] font-bold uppercase tracking-wide text-rose-500">Constantes maternelles</h5>
      <div className="grid gap-3 sm:grid-cols-3">
        <ChampCompact label="Date" type="date" value={nouvelle.dateMesure} onChange={champ("dateMesure")} />
        <ChampCompact label="Mois / semaines accomplis" value={nouvelle.moisSemainesAccomplis} onChange={champ("moisSemainesAccomplis")} />
        <ChampCompact label="Poids (kg)" type="number" min="20" max="250" step="0.1" value={nouvelle.poids} onChange={champ("poids")} />
        <ChampCompact label="Tension systolique" type="number" min="60" max="260" value={nouvelle.tensionSystolique} onChange={champ("tensionSystolique")} />
        <ChampCompact label="Tension diastolique" type="number" min="30" max="180" value={nouvelle.tensionDiastolique} onChange={champ("tensionDiastolique")} />
        <ChampCompact label="Glycémie" type="number" min="0.2" max="6" step="0.1" value={nouvelle.glycemie} onChange={champ("glycemie")} />
        <CaseCompact label="Œdèmes" checked={nouvelle.oedemes} onChange={champ("oedemes")} />
        <CaseCompact label="Mictalgie" checked={nouvelle.mictalgie} onChange={champ("mictalgie")} />
      </div>

      <h5 className="mb-2 mt-5 text-[13px] font-bold uppercase tracking-wide text-rose-500">Évaluation fœtale et suivi</h5>
      <div className="grid gap-3 sm:grid-cols-3">
        <ChampCompact label="Hauteur utérine (cm)" type="number" min="5" max="60" step="0.1" value={nouvelle.hauteurUterine} onChange={champ("hauteurUterine")} />
        <ChampCompact label="BCF" value={nouvelle.bcf} onChange={champ("bcf")} />
        <ChampCompact label="Mouvements fœtaux" value={nouvelle.mouvementsFoetaux} onChange={champ("mouvementsFoetaux")} />
        <SelectCompact label="Présentation" value={nouvelle.presentation} onChange={champ("presentation")} options={LABELS_PRESENTATION} />
      </div>

      <h5 className="mb-2 mt-5 text-[13px] font-bold uppercase tracking-wide text-rose-500">Signes d'alerte</h5>
      <div className="flex flex-wrap gap-5">
        <CaseCompact label="Pertes de sang" checked={nouvelle.pertesSang} onChange={champ("pertesSang")} />
        <CaseCompact label="Pertes d'eau" checked={nouvelle.pertesEau} onChange={champ("pertesEau")} />
        <CaseCompact label="Pertes de pus" checked={nouvelle.pertesPus} onChange={champ("pertesPus")} />
        <CaseCompact label="Contractions" checked={nouvelle.contractions} onChange={champ("contractions")} />
      </div>

      <h5 className="mb-2 mt-5 text-[13px] font-bold uppercase tracking-wide text-rose-500">Examens</h5>
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectCompact label="Albuminurie" value={nouvelle.albuminurie} onChange={champ("albuminurie")} options={LABELS_RESULTAT_TEST} placeholder="Non testé" />
        <SelectCompact label="Glycosurie" value={nouvelle.glycosurie} onChange={champ("glycosurie")} options={LABELS_RESULTAT_TEST} placeholder="Non testé" />
        <SelectCompact label="Bassin / promontoire" value={nouvelle.bassinPromontoire} onChange={champ("bassinPromontoire")} options={LABELS_ACCESSIBILITE} placeholder="Non évalué" />
      </div>

      <h5 className="mb-2 mt-5 text-[13px] font-bold uppercase tracking-wide text-rose-500">Observations et recommandations</h5>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectCompact label="Décision du centre" value={nouvelle.decisionCentre} onChange={champ("decisionCentre")} options={LABELS_DECISION_CENTRE} />
        <ChampCompact label="Raison de référence" value={nouvelle.raisonReference} onChange={champ("raisonReference")} />
        <div className="sm:col-span-2">
          <TexteLong
            label="Observations / conduite à tenir"
            value={nouvelle.traitementObservation}
            onChange={champ("traitementObservation")}
            placeholder="Traitement prescrit, examen à refaire, conseils donnés…"
          />
        </div>
        <div className="sm:col-span-2">
          <TexteLong
            label="Recommandations à la patiente"
            value={nouvelle.notes}
            onChange={champ("notes")}
            placeholder="Repos, hydratation, signes d'alerte à surveiller…"
          />
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={enregistrer}
          disabled={enCours}
          className="rounded-full bg-rose-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-rose-600 disabled:opacity-60"
        >
          {enCours ? "Enregistrement…" : "Enregistrer la consultation"}
        </button>
        <button onClick={onAnnuler} className="rounded-full px-4 py-2 text-[13px] font-bold text-wine-700/60 hover:text-wine-900">
          Annuler
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Étape 3 — Examens complémentaires (EA 3.2)                          */
/* ------------------------------------------------------------------ */

const TYPES_EXAMEN = {
  LABORATOIRE: "Laboratoire",
  ECHOGRAPHIE: "Échographie",
  AUTRE: "Autre examen",
};

const examenVide = {
  type: "LABORATOIRE",
  titre: "",
  dateResultat: new Date().toISOString().slice(0, 10),
  description: "",
  conclusion: "",
};

function EtapeExamens({ grossesseId, onTerminer }) {
  const [saisieOuverte, setSaisieOuverte] = useState(false);
  const [examen, setExamen] = useState(examenVide);
  const [examens, setExamens] = useState([]);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const champ = (cle) => (valeur) => setExamen((old) => ({ ...old, [cle]: valeur }));

  const enregistrerExamen = async () => {
    setErreur("");
    if (!examen.titre.trim()) {
      setErreur("Indiquez l'examen prescrit ou le titre du résultat.");
      return;
    }
    setEnCours(true);
    try {
      const cree = await creerResultatExamen(grossesseId, {
        type: examen.type,
        titre: examen.titre.trim(),
        dateResultat: examen.dateResultat || undefined,
        description: examen.description.trim() || undefined,
        conclusion: examen.conclusion.trim() || undefined,
      });
      setExamens((old) => [...old, cree]);
      setExamen({ ...examenVide, type: examen.type });
      setSaisieOuverte(false);
    } catch (err) {
      setErreur(err.message || "Impossible d'enregistrer cet examen.");
    } finally {
      setEnCours(false);
    }
  };

  const supprimerExamen = async (id) => {
    setErreur("");
    try {
      await supprimerResultatExamen(id);
      setExamens((old) => old.filter((item) => item.id !== id));
    } catch (err) {
      setErreur(err.message || "Impossible de supprimer cet examen.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <p className="text-sm font-bold text-emerald-800">Consultation enregistrée</p>
        <p className="mt-1 text-sm text-emerald-800/80">
          Elle est désormais visible dans le carnet de suivi de la patiente et dans votre historique de consultations.
        </p>
      </div>

      <div className="rounded-xl border border-blush-200 bg-white p-4">
        <p className="text-sm font-bold text-wine-900">Des examens complémentaires sont-ils nécessaires ?</p>
        <p className="mt-1 text-[13px] text-wine-700/60">
          Vous pouvez prescrire un examen de laboratoire ou une imagerie, puis saisir les résultats déjà disponibles.
        </p>

        {erreur && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[13px] font-semibold text-rose-600">{erreur}</p>}

        {examens.length > 0 && (
          <ul className="mt-3 space-y-2">
            {examens.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-blush-50 px-3 py-2">
                <div>
                  <p className="text-sm font-bold text-wine-900">{item.titre}</p>
                  <p className="text-[13px] text-wine-700/60">
                    {TYPES_EXAMEN[item.type] ?? item.type}
                    {item.dateResultat && ` · ${new Date(item.dateResultat).toLocaleDateString("fr-FR")}`}
                    {item.conclusion && ` · ${item.conclusion}`}
                  </p>
                </div>
                <button onClick={() => supprimerExamen(item.id)} className="text-[13px] font-bold text-rose-500 hover:underline">
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}

        {saisieOuverte ? (
          <div className="mt-4 rounded-xl border border-blush-100 p-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <SelectCompact label="Type d'examen" value={examen.type} onChange={champ("type")} options={TYPES_EXAMEN} placeholder="Choisir" />
              <ChampCompact label="Examen / titre du résultat" value={examen.titre} onChange={champ("titre")} placeholder="NFS, échographie du 2e trimestre…" />
              <ChampCompact label="Date du résultat" type="date" value={examen.dateResultat} onChange={champ("dateResultat")} />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <TexteLong label="Prescription / description" value={examen.description} onChange={champ("description")} placeholder="Examen demandé, bilan à réaliser…" />
              <TexteLong label="Résultat / conclusion" value={examen.conclusion} onChange={champ("conclusion")} placeholder="Résultats disponibles, interprétation…" />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={enregistrerExamen}
                disabled={enCours}
                className="rounded-full bg-rose-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-rose-600 disabled:opacity-60"
              >
                {enCours ? "Enregistrement…" : "Enregistrer l'examen"}
              </button>
              <button onClick={() => setSaisieOuverte(false)} className="rounded-full px-4 py-2 text-[13px] font-bold text-wine-700/60 hover:text-wine-900">
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => setSaisieOuverte(true)} className="rounded-full bg-blush-100 px-4 py-2 text-[13px] font-bold text-wine-700 transition hover:bg-blush-200">
              Oui, prescrire des examens
            </button>
            <button onClick={onTerminer} className="rounded-full bg-rose-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-rose-600">
              Non, terminer la consultation
            </button>
          </div>
        )}
      </div>

      {saisieOuverte && (
        <button onClick={onTerminer} className="text-[13px] font-bold text-wine-700/60 hover:text-wine-900">
          Terminer la consultation sans autre examen
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Assistant « Nouvelle consultation » (enchaînement des 3 étapes)     */
/* ------------------------------------------------------------------ */

function NouvelleConsultation({ patienteId, grossesseId, onConsultationEnregistree, onTerminer }) {
  const [etape, setEtape] = useState("antecedents");
  const [antecedents, setAntecedents] = useState(null);
  const [chargementAntecedents, setChargementAntecedents] = useState(true);
  const [erreurAntecedents, setErreurAntecedents] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;
    getAntecedents(patienteId)
      .then((data) => {
        if (actif) setAntecedents(normaliserAntecedents(data));
      })
      .catch((err) => {
        if (actif) setErreurAntecedents(err.message || "Impossible de charger les antécédents.");
      })
      .finally(() => {
        if (actif) setChargementAntecedents(false);
      });
    return () => {
      actif = false;
    };
  }, [patienteId]);

  const enregistrerConsultation = async (nouvelle) => {
    setEnCours(true);
    setErreur("");
    try {
      const payload = {
        ...nouvelle,
        poids: nouvelle.poids ? Number(nouvelle.poids) : undefined,
        tensionSystolique: nouvelle.tensionSystolique ? Number(nouvelle.tensionSystolique) : undefined,
        tensionDiastolique: nouvelle.tensionDiastolique ? Number(nouvelle.tensionDiastolique) : undefined,
        glycemie: nouvelle.glycemie ? Number(nouvelle.glycemie) : undefined,
        hauteurUterine: nouvelle.hauteurUterine ? Number(nouvelle.hauteurUterine) : undefined,
        moisSemainesAccomplis: nouvelle.moisSemainesAccomplis || undefined,
        bcf: nouvelle.bcf || undefined,
        mouvementsFoetaux: nouvelle.mouvementsFoetaux || undefined,
        presentation: nouvelle.presentation || undefined,
        decisionCentre: nouvelle.decisionCentre || undefined,
        raisonReference: nouvelle.raisonReference || undefined,
        traitementObservation: nouvelle.traitementObservation || undefined,
        notes: nouvelle.notes || undefined,
      };
      await creerParametreGrossesse(grossesseId, payload);
      onConsultationEnregistree?.();
      setEtape("examens");
    } catch (err) {
      setErreur(err.message || "Impossible d'enregistrer la consultation.");
    } finally {
      setEnCours(false);
    }
  };

  const etapes = [
    ["antecedents", "1. Antécédents"],
    ["consultation", "2. Consultation"],
    ["examens", "3. Examens"],
  ];

  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-wine-900">Nouvelle consultation prénatale</p>
          <p className="text-[13px] text-wine-700/60">Antécédents, constantes et suivi, puis examens complémentaires si besoin.</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {etapes.map(([cle, label]) => (
            <span
              key={cle}
              className={`rounded-full px-3 py-1 text-[13px] font-bold ${
                etape === cle ? "bg-rose-500 text-white" : "bg-white text-wine-700/60"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {etape === "antecedents" && (
        <EtapeAntecedents
          patienteId={patienteId}
          antecedents={antecedents}
          chargement={chargementAntecedents}
          erreurChargement={erreurAntecedents}
          onEnregistres={setAntecedents}
          onPoursuivre={() => setEtape("consultation")}
          onAnnuler={onTerminer}
        />
      )}

      {etape === "consultation" && (
        <FormulaireConsultation
          antecedents={antecedents}
          enCours={enCours}
          erreur={erreur}
          onEnregistrer={enregistrerConsultation}
          onAnnuler={() => setEtape("antecedents")}
        />
      )}

      {etape === "examens" && <EtapeExamens grossesseId={grossesseId} onTerminer={onTerminer} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bloc par trimestre                                                  */
/* ------------------------------------------------------------------ */

function BlocTrimestre({ trimestre, consultations, ouvertParDefaut, onVoirDetail }) {
  const [ouvert, setOuvert] = useState(ouvertParDefaut);

  return (
    <div className="overflow-hidden rounded-2xl border border-blush-100">
      <button
        onClick={() => setOuvert((v) => !v)}
        className="flex w-full items-center justify-between bg-blush-50 px-5 py-3 text-left"
      >
        <div>
          <p className="font-display text-base text-wine-900">{trimestre.titre}</p>
          <p className="text-[13px] text-wine-700/60">{trimestre.sousTitre} · {consultations.length} consultation{consultations.length > 1 ? "s" : ""}</p>
        </div>
        {ouvert ? <ChevronUp size={18} className="text-wine-700/50" /> : <ChevronDown size={18} className="text-wine-700/50" />}
      </button>

      {ouvert && (
        <div className="space-y-3 p-5">
          {consultations.length === 0 && (
            <p className="text-sm text-wine-700/50">Aucune consultation enregistrée sur cette période.</p>
          )}
          {consultations.map((item) => (
            <LigneConsultation key={item.id} item={item} onVoirDetail={onVoirDetail} />
          ))}
        </div>
      )}
    </div>
  );
}

// Affiche les consultations (paramètres de grossesse) regroupées par trimestre.
// Le bouton « Nouvelle consultation » ouvre un assistant en 3 étapes :
// antécédents (avec création si absents), consultation, puis examens complémentaires.
export default function ConsultationsTrimestre({ patienteId, parametres, ddr, grossesseId, semainesActuelles, onAjoutee }) {
  const [consultationDetail, setConsultationDetail] = useState(null);
  const [nouvelleOuverte, setNouvelleOuverte] = useState(false);
  const groupes = grouperParTrimestre(parametres, ddr);
  const trimestreActuel = semainesActuelles == null ? null : semainesActuelles < 14 ? "T1" : semainesActuelles < 28 ? "T2" : "T3";

  return (
    <div className="space-y-3">
      {!nouvelleOuverte && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blush-50 px-4 py-3">
          <div>
            <p className="text-sm font-bold text-wine-900">Enregistrer une consultation</p>
            <p className="text-[13px] text-wine-700/60">Vérifiez les antécédents, saisissez les constantes puis les examens éventuels.</p>
          </div>
          <button
            onClick={() => setNouvelleOuverte(true)}
            className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-rose-600"
          >
            <Plus size={14} /> Nouvelle consultation
          </button>
        </div>
      )}

      {nouvelleOuverte && (
        <NouvelleConsultation
          patienteId={patienteId}
          grossesseId={grossesseId}
          onConsultationEnregistree={onAjoutee}
          onTerminer={() => {
            setNouvelleOuverte(false);
            onAjoutee?.();
          }}
        />
      )}

      {TRIMESTRES.map((trimestre) => (
        <BlocTrimestre
          key={trimestre.cle}
          trimestre={trimestre}
          consultations={groupes[trimestre.cle]}
          ouvertParDefaut={trimestre.cle === trimestreActuel}
          onVoirDetail={setConsultationDetail}
        />
      ))}
      <ConsultationDetailModal consultation={consultationDetail} onFermer={() => setConsultationDetail(null)} />
    </div>
  );
}
