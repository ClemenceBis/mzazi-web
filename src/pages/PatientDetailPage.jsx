import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Baby, CalendarDays, FlaskConical, HeartPulse, Printer, Save, Stethoscope, Trash2 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Alert from "../components/Alert.jsx";
import {
  creerRendezVous,
  creerResultatExamen,
  getAccouchement,
  getAntecedents,
  getMesPatientes,
  getMesuresPreventives,
  getGrossessesPatiente,
  getParametresGrossesse,
  getRendezVousMedecin,
  getResultatsExamen,
  getSuiviMaternite,
  mettreAJourStatutRendezVous,
  saveAccouchement,
  saveAntecedents,
  saveMesuresPreventives,
  saveSuiviMaternite,
  supprimerResultatExamen,
} from "../lib/api.js";
import { calculerSemainesGrossesse, calculerTrimestre } from "../lib/grossesse.js";
import { datetimeLocalMinimum, estDatetimeFutur, versDateInput } from "../lib/date.js";
import { imprimerFicheCpn } from "../lib/ficheCpnPdf.js";

// Champs de date utilisés pour les mesures préventives
const DATE_FIELDS_PREVENTION = ["vat1Date", "vat2Date", "vat3Date", "vat4Date", "vat5Date", "sp1Date", "sp2Date", "sp3Date", "sp3PourVihDate", "vermifugeDate"];

// Valeurs par défaut pour les antécédents (structure utilisée pour initialiser le state)
const antecedentsInitiaux = {
  tuberculose: false, hypertension: false, pathologieCardiaque: false, diabete: false,
  hemoglobinopathie: false, mutilationGenitale: false, istVihSida: "NON_TESTE", autresProblemes: "",
  cesarienne: false, cerclage: false, fibromeUterin: false, fractureBassin: false,
  parite: "", gestite: "", enfantsVivants: "", nombreAvortements: "", avortement1erTrimestre: false,
  primipareAgeRisque: false, dateDernierAccouchement: "", intervalleMoins2Ans: false,
  dystocieDernierAccouchement: false, poidsNaissancePlusEleveKg: "", dernierEnfantPremature: false,
  dernierEnfantPostMature: false, dernierEnfantMortNe: false, dernierEnfantDecesAvant7Jours: false,
  complicationsPostPartum: "", traitementSterilite: "",
};

// Valeurs par défaut pour les mesures préventives (toutes les dates initialisées à "")
const preventionInitiale = {
  ...Object.fromEntries(DATE_FIELDS_PREVENTION.map((key) => [key, ""])),
  dortSousMoustiquaire: false, supplementationFer: "", cdvFait: false,
};

// Structure par défaut des données d'accouchement/post-partum
const accouchementInitial = {
  dateAccouchement: "", lieu: "", modeAccouchement: "", poidsEnfantKg: "", sexeEnfant: "", apgar: "",
  statutNouveauNe: "VIVANT", polio1: false, bcg: false, nevirapineCotrimoxazolePVV: "",
  complicationAccouchement: "", reanimationNouveauNe: false, complicationPostPartum: "",
  allaitementExclusifDansHeure: false, rdvCpon: "", planificationFamiliale: "", ferEtVitamineAMere: false,
};

const suiviMaterniteInitial = {
  date: "", examenPhysique: "", examensParacliniques: "", observations: "", conclusion: "", decision: "",
};

// Helper: formater une date pour un input type=date (YYYY-MM-DD) en heure locale
const dateInput = (value) => versDateInput(value);

// Normalise les données provenant de l'API en appliquant les valeurs par défaut
// et en convertissant les champs date pour les inputs HTML.
const normaliser = (data, defaults) => {
  const result = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (data?.[key] !== undefined && data[key] !== null) result[key] = data[key];
  }
  for (const key of [...DATE_FIELDS_PREVENTION, "dateDernierAccouchement", "dateAccouchement", "rdvCpon", "date"]) {
    if (key in result) result[key] = dateInput(result[key]);
  }
  return result;
};

// Champs numériques attendus : on les convertit en Number avant envoi
const NUMERIC_FIELDS = new Set(["parite", "gestite", "enfantsVivants", "nombreAvortements", "poidsNaissancePlusEleveKg", "poidsEnfantKg"]);
const nettoyer = (data) => Object.fromEntries(Object.entries(data).map(([key, value]) => [
  key,
  value === "" ? null : NUMERIC_FIELDS.has(key) ? Number(value) : value,
]));

// Composant réutilisable pour un champ (input ou select)
function Champ({ label, value, onChange, type = "text", options, ...props }) {
  return <label className="block"><span className="mb-1 block text-[13px] font-bold text-wine-700/70">{label}</span>
    {options ? <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="field" {...props}>
      <option value="">Non renseigné</option>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select> : <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="field" {...props} />}
  </label>;
}

// Case à cocher simple
function Case({ label, checked, onChange }) {
  return <label className="flex items-center gap-2 text-sm text-wine-700"><input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-rose-500" />{label}</label>;
}

// Section visuelle réutilisable avec icône
function Section({ title, icon: Icon, children }) {
  return <section className="panel p-5 sm:p-6"><h2 className="mb-5 flex items-center gap-2 font-display text-xl text-wine-900"><Icon size={20} className="text-rose-500" />{title}</h2>{children}</section>;
}

export default function PatientDetailPage() {
  // Récupère l'ID de la patiente depuis l'URL
  const { patienteId } = useParams();
  // Etats locaux pour stocker les données affichées et les statuts UI
  const [patiente, setPatiente] = useState(null);
  const [grossesses, setGrossesses] = useState([]);
  const [grossesseId, setGrossesseId] = useState("");
  const [antecedents, setAntecedents] = useState(antecedentsInitiaux);
  const [prevention, setPrevention] = useState(preventionInitiale);
  const [accouchement, setAccouchement] = useState(accouchementInitial);
  const [suiviMaternite, setSuiviMaternite] = useState(suiviMaterniteInitial);
  const [resultats, setResultats] = useState([]);
  const [resultat, setResultat] = useState({ type: "LABORATOIRE", titre: "", dateResultat: "", description: "", conclusion: "" });
  const [parametres, setParametres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [sauvegarde, setSauvegarde] = useState("");
  const [rendezVous, setRendezVous] = useState([]);
  const [rdvGrossesseId, setRdvGrossesseId] = useState("");
  const [rdvDate, setRdvDate] = useState("");
  const [rdvMotif, setRdvMotif] = useState("");
  const [rdvEnCours, setRdvEnCours] = useState(false);
  const [rdvErreur, setRdvErreur] = useState("");

  // Chargement initial : liste des patientes liées, grossesses et antécédents
  useEffect(() => {
    Promise.all([getMesPatientes(), getGrossessesPatiente(patienteId), getAntecedents(patienteId)])
      .then(([liaisons, grossessesData, antecedentsData]) => {
        // On cherche la patiente liée à l'utilisateur courant
        setPatiente(liaisons.find((liaison) => liaison.patiente.id === patienteId)?.patiente ?? null);
        setGrossesses(grossessesData);
        // On sélectionne la grossesse en cours si présente, sinon la première
        const grossesseInitiale = grossessesData.find((g) => g.statut === "EN_COURS")?.id ?? grossessesData[0]?.id ?? "";
        setGrossesseId(grossesseInitiale);
        setRdvGrossesseId(grossesseInitiale);
        setAntecedents(normaliser(antecedentsData, antecedentsInitiaux));
      })
      .catch((err) => setErreur(err.message || "Impossible de charger la fiche patiente."))
      .finally(() => setChargement(false));
  }, [patienteId]);

  // Lorsqu'une grossesse est sélectionnée, charger les données associées (prévention, accouchement, paramètres)
  useEffect(() => {
    if (!grossesseId) return;
    Promise.all([getMesuresPreventives(grossesseId), getAccouchement(grossesseId), getParametresGrossesse(grossesseId), getSuiviMaternite(grossesseId), getResultatsExamen(grossesseId)])
      .then(([preventionData, accouchementData, parametresData, suiviData, resultatsData]) => {
        setPrevention(normaliser(preventionData, preventionInitiale));
        setAccouchement(normaliser(accouchementData, accouchementInitial));
        setParametres(parametresData);
        setSuiviMaternite(normaliser(suiviData, suiviMaterniteInitial));
        setResultats(resultatsData);
      })
      .catch((err) => setErreur(err.message || "Impossible de charger le suivi de grossesse."));
  }, [grossesseId]);

  useEffect(() => {
    getRendezVousMedecin()
      .then((liste) => setRendezVous(liste.filter((rdv) => String(rdv.patienteId) === String(patienteId))))
      .catch((err) => setRdvErreur(err.message || "Impossible de charger les rendez-vous."));
  }, [patienteId]);

  // Helper pour créer des setters partiels : setField(setAntecedents)("tuberculose")(true)
  const setField = (setter) => (key) => (value) => setter((old) => ({ ...old, [key]: value }));

  // Sauvegarde centralisée : selon le type, on appelle l'API correspondante
  const sauvegarder = async (type) => {
    setSauvegarde(type); setErreur(""); setSucces("");
    try {
      if (type === "antecedents") await saveAntecedents(patienteId, nettoyer(antecedents));
      if (type === "prevention") await saveMesuresPreventives(grossesseId, nettoyer(prevention));
      if (type === "accouchement") await saveAccouchement(grossesseId, nettoyer(accouchement));
      if (type === "suivi") await saveSuiviMaternite(grossesseId, nettoyer(suiviMaternite));
      setSucces("Modifications enregistrées.");
    } catch (err) { setErreur(err.message || "La sauvegarde a échoué."); }
    finally { setSauvegarde(""); }
  };

  const chargerRendezVous = () =>
    getRendezVousMedecin()
      .then((liste) =>
        setRendezVous(liste.filter((rdv) => String(rdv.patienteId) === String(patienteId))),
      )
      .catch((err) => setRdvErreur(err.message || "Impossible de recharger les rendez-vous."));

  const planifierRendezVous = async (e) => {
    e.preventDefault();
    setRdvErreur("");
    setErreur("");
    setSucces("");
    if (!rdvGrossesseId || !rdvDate) {
      setRdvErreur("Sélectionnez une grossesse et une date de rendez-vous.");
      return;
    }
    const date = new Date(rdvDate);
    if (Number.isNaN(date.getTime())) {
      setRdvErreur("La date du rendez-vous est invalide.");
      return;
    }
    if (!estDatetimeFutur(rdvDate)) {
      setRdvErreur("Choisissez une date et une heure à venir.");
      return;
    }
    setRdvEnCours(true);
    try {
      await creerRendezVous(rdvGrossesseId, {
        dateRdv: date.toISOString(),
        ...(rdvMotif.trim() ? { motif: rdvMotif.trim() } : {}),
      });
      setSucces("Rendez-vous planifié.");
      setRdvDate("");
      setRdvMotif("");
      await chargerRendezVous();
    } catch (err) {
      setRdvErreur(err.message || "Impossible de planifier le rendez-vous.");
    } finally {
      setRdvEnCours(false);
    }
  };

  const changerStatutRdv = async (id, statut) => {
    setRdvErreur("");
    setSucces("");
    try {
      await mettreAJourStatutRendezVous(id, statut);
      setSucces("Statut du rendez-vous mis à jour.");
      await chargerRendezVous();
    } catch (err) {
      setRdvErreur(err.message || "Impossible de modifier le statut du rendez-vous.");
    }
  };

  const chargerResultats = () => getResultatsExamen(grossesseId).then(setResultats);

  const ajouterResultat = async (e) => {
    e.preventDefault();
    setErreur("");
    setSucces("");
    if (!grossesseId || !resultat.titre.trim()) {
      setErreur("Indiquez un titre pour le résultat.");
      return;
    }
    try {
      await creerResultatExamen(grossesseId, {
        ...resultat,
        dateResultat: resultat.dateResultat ? new Date(resultat.dateResultat).toISOString() : undefined,
      });
      setResultat({ type: "LABORATOIRE", titre: "", dateResultat: "", description: "", conclusion: "" });
      setSucces("Résultat d'examen enregistré.");
      await chargerResultats();
    } catch (err) {
      setErreur(err.message || "Impossible d'enregistrer le résultat.");
    }
  };

  const supprimerResultat = async (id) => {
    setErreur("");
    try {
      await supprimerResultatExamen(id);
      await chargerResultats();
    } catch (err) {
      setErreur(err.message || "Impossible de supprimer le résultat.");
    }
  };

  // Calculs dérivés pour l'affichage (semaines de grossesse, etc.)
  const grossesse = grossesses.find((item) => item.id === grossesseId);
  const semaines = grossesse ? calculerSemainesGrossesse(grossesse.ddr) : null;

  // États d'erreur / chargement : affichage simplifié
  if (chargement) return <DashboardLayout title="Fiche patiente"><p className="text-wine-700/60">Chargement de la fiche…</p></DashboardLayout>;
  if (erreur && !patiente) return <DashboardLayout title="Fiche patiente"><Alert variant="error">{erreur}</Alert></DashboardLayout>;
  if (!patiente) return <DashboardLayout title="Fiche patiente"><Alert variant="error">Cette patiente n’est pas liée à votre compte.</Alert></DashboardLayout>;

  return <DashboardLayout title="Fiche patiente">
    <PageHeader
      eyebrow="Dossier de suivi"
      title={`${patiente.prenom} ${patiente.nom}`}
      description={[patiente.user?.email, patiente.telephone].filter(Boolean).join(" · ")}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/medecin/patientes" className="btn-soft">
            <ArrowLeft size={16} /> Retour aux patientes
          </Link>
          {grossesse && (
            <button
              type="button"
              onClick={() => imprimerFicheCpn({ patiente, grossesse, antecedents, prevention, accouchement, parametres })}
              className="btn-primary"
            >
              <Printer size={16} /> Imprimer / PDF
            </button>
          )}
        </div>
      }
    />
    {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}
    {succes && <div className="mb-4"><Alert variant="success">{succes}</Alert></div>}

    {grossesse && (
      <Card className="mb-6 flex flex-wrap items-center gap-x-8 gap-y-3 p-5">
        <div>
          <p className="section-kicker">Grossesse suivie</p>
          <p className="mt-1 font-display text-xl font-semibold text-wine-900">{semaines} SA · {calculerTrimestre(semaines)}</p>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wide text-wine-700/50">Date présumée d'accouchement</p>
          <p className="mt-1 font-bold text-wine-900">{new Date(grossesse.dpa).toLocaleDateString("fr-FR")}</p>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wide text-wine-700/50">Début de grossesse</p>
          <p className="mt-1 font-bold text-wine-900">{new Date(grossesse.ddr).toLocaleDateString("fr-FR")}</p>
        </div>
      </Card>
    )}

    {grossesses.length === 0 ? <Alert variant="warning">Aucune grossesse n’a encore été déclarée par cette patiente.</Alert> : <>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Grossesses de la patiente">{grossesses.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === grossesseId}
          onClick={() => { setGrossesseId(item.id); setRdvGrossesseId(item.id); }}
          className={item.id === grossesseId ? "btn-primary !py-2" : "btn-soft !py-2"}
        >
          Grossesse du {new Date(item.ddr).toLocaleDateString("fr-FR")} · {item.statut.replaceAll("_", " ")}
        </button>
      ))}</div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Antécédents médicaux" icon={Stethoscope}>
          <h3 className="mb-3 text-sm font-bold text-wine-900">Médicaux et chirurgicaux</h3><div className="grid gap-2 sm:grid-cols-2">{[["tuberculose","Tuberculose"],["hypertension","Hypertension"],["pathologieCardiaque","Pathologie cardiaque"],["diabete","Diabète"],["hemoglobinopathie","Hémoglobinopathie"],["mutilationGenitale","Mutilation génitale"],["cesarienne","Césarienne antérieure"],["cerclage","Cerclage"],["fibromeUterin","Fibrome utérin"],["fractureBassin","Fracture du bassin"]].map(([key,label]) => <Case key={key} label={label} checked={antecedents[key]} onChange={setField(setAntecedents)(key)} />)}</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2"><Champ label="IST / VIH / SIDA" value={antecedents.istVihSida} onChange={setField(setAntecedents)("istVihSida")} options={[["NEGATIF","Négatif"],["POSITIF","Positif"],["NON_TESTE","Non testé"]]} /><Champ label="Autres problèmes" value={antecedents.autresProblemes} onChange={setField(setAntecedents)("autresProblemes")} /></div>
          <h3 className="mb-3 mt-6 text-sm font-bold text-wine-900">Antécédents obstétricaux</h3><div className="grid gap-3 sm:grid-cols-2"><Champ label="Gestité" type="number" value={antecedents.gestite} onChange={setField(setAntecedents)("gestite")} /><Champ label="Parité" type="number" value={antecedents.parite} onChange={setField(setAntecedents)("parite")} /><Champ label="Enfants vivants" type="number" value={antecedents.enfantsVivants} onChange={setField(setAntecedents)("enfantsVivants")} /><Champ label="Nombre d’avortements" type="number" value={antecedents.nombreAvortements} onChange={setField(setAntecedents)("nombreAvortements")} /><Champ label="Dernier accouchement" type="date" value={antecedents.dateDernierAccouchement} onChange={setField(setAntecedents)("dateDernierAccouchement")} /><Champ label="Poids naissance le plus élevé (kg)" type="number" value={antecedents.poidsNaissancePlusEleveKg} onChange={setField(setAntecedents)("poidsNaissancePlusEleveKg")} /></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">{[["avortement1erTrimestre","Avortement au 1er trimestre"],["primipareAgeRisque","Primipare à risque"],["intervalleMoins2Ans","Intervalle inférieur à 2 ans"],["dystocieDernierAccouchement","Dystocie au dernier accouchement"],["dernierEnfantPremature","Dernier enfant prématuré"],["dernierEnfantPostMature","Dernier enfant post-mature"],["dernierEnfantMortNe","Dernier enfant mort-né"],["dernierEnfantDecesAvant7Jours","Décès avant 7 jours"]].map(([key,label]) => <Case key={key} label={label} checked={antecedents[key]} onChange={setField(setAntecedents)(key)} />)}</div>
          <div className="mt-4 grid gap-3"><Champ label="Antécédents de complications post-partum" value={antecedents.complicationsPostPartum} onChange={setField(setAntecedents)("complicationsPostPartum")} /><Champ label="Traitement de stérilité" value={antecedents.traitementSterilite} onChange={setField(setAntecedents)("traitementSterilite")} /></div><SaveButton onClick={() => sauvegarder("antecedents")} loading={sauvegarde === "antecedents"} />
        </Section>

        <div className="space-y-6"><Section title="Mesures préventives" icon={HeartPulse}><div className="grid gap-3 sm:grid-cols-2">{DATE_FIELDS_PREVENTION.map((key) => <Champ key={key} label={key.replace(/([A-Z])/g, " $1").replace("Date", "").replace("vat", "VAT").replace("sp", "SP").trim()} type="date" value={prevention[key]} onChange={setField(setPrevention)(key)} />)}<Champ label="Supplémentation fer" value={prevention.supplementationFer} onChange={setField(setPrevention)("supplementationFer")} /></div><div className="mt-4 flex flex-wrap gap-5"><Case label="Dort sous moustiquaire" checked={prevention.dortSousMoustiquaire} onChange={setField(setPrevention)("dortSousMoustiquaire")} /><Case label="CDV effectué" checked={prevention.cdvFait} onChange={setField(setPrevention)("cdvFait")} /></div><SaveButton onClick={() => sauvegarder("prevention")} loading={sauvegarde === "prevention"} /></Section>

          
        </div>
      </div>

      <div className="mt-6"><Section title="Accouchement et post-partum" icon={Baby}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><Champ label="Date d’accouchement" type="date" value={accouchement.dateAccouchement} onChange={setField(setAccouchement)("dateAccouchement")} /><Champ label="Lieu" value={accouchement.lieu} onChange={setField(setAccouchement)("lieu")} /><Champ label="Mode" value={accouchement.modeAccouchement} onChange={setField(setAccouchement)("modeAccouchement")} options={[["EUTOCIQUE","Eutocique"],["DYSTOCIQUE","Dystocique"],["CESARIENNE","Césarienne"]]} /><Champ label="Poids enfant (kg)" type="number" value={accouchement.poidsEnfantKg} onChange={setField(setAccouchement)("poidsEnfantKg")} /><Champ label="Sexe de l’enfant" value={accouchement.sexeEnfant} onChange={setField(setAccouchement)("sexeEnfant")} /><Champ label="APGAR" value={accouchement.apgar} onChange={setField(setAccouchement)("apgar")} /><Champ label="Statut nouveau-né" value={accouchement.statutNouveauNe} onChange={setField(setAccouchement)("statutNouveauNe")} options={[["VIVANT","Vivant"],["MORT_NE","Mort-né"],["DECES_AVANT_24H","Décès avant 24 h"]]} /><Champ label="Rendez-vous CPON" type="date" value={accouchement.rdvCpon} onChange={setField(setAccouchement)("rdvCpon")} /><Champ label="Planification familiale" value={accouchement.planificationFamiliale} onChange={setField(setAccouchement)("planificationFamiliale")} /></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><Champ label="Complication d’accouchement" value={accouchement.complicationAccouchement} onChange={setField(setAccouchement)("complicationAccouchement")} /><Champ label="Complication post-partum" value={accouchement.complicationPostPartum} onChange={setField(setAccouchement)("complicationPostPartum")} /><Champ label="Névirapine / cotrimoxazole PVV" value={accouchement.nevirapineCotrimoxazolePVV} onChange={setField(setAccouchement)("nevirapineCotrimoxazolePVV")} /></div><div className="mt-4 flex flex-wrap gap-5">{[["polio1","Polio 1 administré"],["bcg","BCG administré"],["reanimationNouveauNe","Réanimation du nouveau-né"],["allaitementExclusifDansHeure","Allaitement exclusif dans l’heure"],["ferEtVitamineAMere","Fer et vitamine A à la mère"]].map(([key,label]) => <Case key={key} label={label} checked={accouchement[key]} onChange={setField(setAccouchement)(key)} />)}</div><SaveButton onClick={() => sauvegarder("accouchement")} loading={sauvegarde === "accouchement"} /></Section></div>

      <div className="mt-6"><Section title="Résultats d'examens" icon={FlaskConical}>
        <form onSubmit={ajouterResultat} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Champ label="Type" value={resultat.type} onChange={(v) => setResultat((old) => ({ ...old, type: v }))} options={[["LABORATOIRE","Laboratoire"],["ECHOGRAPHIE","Échographie"],["AUTRE","Autre"]]} />
          <Champ label="Titre" value={resultat.titre} onChange={(v) => setResultat((old) => ({ ...old, titre: v }))} />
          <Champ label="Date" type="date" value={resultat.dateResultat} onChange={(v) => setResultat((old) => ({ ...old, dateResultat: v }))} />
          <Champ label="Description" value={resultat.description} onChange={(v) => setResultat((old) => ({ ...old, description: v }))} />
          <Champ label="Conclusion" value={resultat.conclusion} onChange={(v) => setResultat((old) => ({ ...old, conclusion: v }))} />
          <button type="submit" className="btn-primary self-end">Ajouter le résultat</button>
        </form>

        {resultats.length === 0 ? <p className="mt-5 text-sm text-wine-700/60">Aucun résultat enregistré pour cette grossesse.</p> : (
          <ul className="mt-5 space-y-3">
            {resultats.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-blush-200 bg-blush-50/50 p-4">
                <div>
                  <p className="font-bold text-wine-900">{item.titre}</p>
                  <p className="text-[13px] text-wine-700/60">{item.type === "ECHOGRAPHIE" ? "Échographie" : item.type === "LABORATOIRE" ? "Laboratoire" : "Autre"} · {new Date(item.dateResultat).toLocaleDateString("fr-FR")}</p>
                  {item.description && <p className="mt-1 text-sm text-wine-700">{item.description}</p>}
                  {item.conclusion && <p className="mt-1 text-sm font-semibold text-wine-900">Conclusion : {item.conclusion}</p>}
                </div>
                <button onClick={() => supprimerResultat(item.id)} title="Supprimer ce résultat" className="rounded-full p-2 text-rose-500 hover:bg-rose-50"><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        )}
      </Section></div>

      <div className="mt-6"><Section title="Suivi à la maternité" icon={Stethoscope}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Champ label="Date du suivi" type="date" value={suiviMaternite.date} onChange={setField(setSuiviMaternite)("date")} />
          <Champ label="Examen physique" value={suiviMaternite.examenPhysique} onChange={setField(setSuiviMaternite)("examenPhysique")} />
          <Champ label="Examens paracliniques" value={suiviMaternite.examensParacliniques} onChange={setField(setSuiviMaternite)("examensParacliniques")} />
          <Champ label="Observations" value={suiviMaternite.observations} onChange={setField(setSuiviMaternite)("observations")} />
          <Champ label="Conclusion" value={suiviMaternite.conclusion} onChange={setField(setSuiviMaternite)("conclusion")} />
          <Champ label="Décision prise" value={suiviMaternite.decision} onChange={setField(setSuiviMaternite)("decision")} />
        </div>
        <SaveButton onClick={() => sauvegarder("suivi")} loading={sauvegarde === "suivi"} />
      </Section></div>

      <div className="mt-6"><Section title="Prochain rendez-vous" icon={CalendarDays}>
        <form onSubmit={planifierRendezVous} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block"><span className="mb-1 block text-[13px] font-bold text-wine-700/70">Grossesse</span>
            <select value={rdvGrossesseId} onChange={(e) => setRdvGrossesseId(e.target.value)} className="field" required>
              <option value="">Choisir une grossesse</option>
              {grossesses.map((item) => <option key={item.id} value={item.id}>Du {new Date(item.ddr).toLocaleDateString("fr-FR")}</option>)}
            </select>
          </label>
          <Champ
            label="Date et heure"
            type="datetime-local"
            value={rdvDate}
            onChange={(valeur) => setRdvDate(valeur)}
            min={datetimeLocalMinimum()}
            required
          />
          <Champ label="Motif (facultatif)" value={rdvMotif} onChange={(valeur) => setRdvMotif(valeur)} />
          <div className="flex items-end"><button type="submit" disabled={rdvEnCours} className="btn-primary w-full"><CalendarDays size={16} />{rdvEnCours ? "Planification…" : "Planifier"}</button></div>
        </form>
        {rdvErreur && <div className="mt-3"><Alert variant="error">{rdvErreur}</Alert></div>}
        <div className="mt-5">
          <h3 className="mb-2 text-sm font-bold text-wine-900">Rendez-vous enregistrés</h3>
          {rendezVous.length === 0 ? <p className="text-sm text-wine-700/60">Aucun rendez-vous enregistré pour cette patiente.</p> : (
            <ul className="divide-y divide-blush-50">
              {[...rendezVous].sort((a, b) => new Date(a.dateRdv) - new Date(b.dateRdv)).map((rdv) => (
                <li key={rdv.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <div className="min-w-0">
                    <span className="font-semibold text-wine-900">{new Date(rdv.dateRdv).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</span>
                    <span className="ml-2 text-wine-700/60">{rdv.motif || "Consultation de suivi"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-blush-100 px-2.5 py-1 text-[13px] font-semibold text-wine-700/70">{rdv.statut?.replace("_", " ") ?? "PLANIFIÉ"}</span>
                    <select
                      value={rdv.statut ?? "PLANIFIE"}
                      onChange={(e) => changerStatutRdv(rdv.id, e.target.value)}
                      className="rounded-lg border border-blush-200 bg-white px-2 py-1 text-[13px] font-semibold text-wine-700"
                      aria-label="Modifier le statut du rendez-vous"
                    >
                      <option value="PLANIFIE">Planifié</option>
                      <option value="CONFIRME">Confirmé</option>
                      <option value="TERMINE">Terminé</option>
                      <option value="ANNULE">Annulé</option>
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section></div>
    </>}
  </DashboardLayout>;
}

function SaveButton({ onClick, loading }) {
  return <button type="button" onClick={onClick} disabled={loading} className="btn-primary mt-6"><Save size={16} />{loading ? "Enregistrement…" : "Enregistrer"}</button>;
}
