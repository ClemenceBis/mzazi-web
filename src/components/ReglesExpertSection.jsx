import { useEffect, useState } from "react";
import { FilePlus2, Save, Trash2 } from "lucide-react";
import Alert from "./Alert.jsx";
import PageHeader from "./PageHeader.jsx";
import {
  getReglesExpert,
  getDocumentsExpert,
  creerDocumentExpert,
  modifierDocumentExpert,
  basculerDocumentExpert,
  supprimerDocumentExpert,
} from "../lib/api.js";

const MODELE_JSON = `[
  {
    "id": "identifiant_unique",
    "niveau": "ROUGE",
    "conditions": [
      { "champ": "pertesSang", "egaleA": true }
    ],
    "explication": "Texte affiché à la patiente et au médecin."
  }
]`;

const CHAMPS = [
  "pertesSang",
  "cephaleesSeveres",
  "troublesVisuels",
  "oedemesBrutaux",
  "pertesEau",
  "douleursAbdominales",
  "mouvementsFoetauxDiminues",
  "fievre",
  "dyspnee",
  "contractions",
];

const vide = { titre: "", source: "", contenu: "", actif: true };

export default function ReglesExpertSection() {
  const [resume, setResume] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [nouveau, setNouveau] = useState(vide);
  const [editions, setEditions] = useState({});
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(null);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const charger = async () => {
    const [r, docs] = await Promise.all([getReglesExpert(), getDocumentsExpert()]);
    setResume(r);
    setDocuments(docs);
    setEditions(
      Object.fromEntries(
        docs.map((d) => [d.id, { titre: d.titre, source: d.source, contenu: "", actif: d.actif }]),
      ),
    );
  };

  useEffect(() => {
    let actif = true;
    Promise.all([getReglesExpert(), getDocumentsExpert()])
      .then(([r, docs]) => {
        if (!actif) return;
        setResume(r);
        setDocuments(docs);
        setEditions(
          Object.fromEntries(
            docs.map((d) => [d.id, { titre: d.titre, source: d.source, contenu: "", actif: d.actif }]),
          ),
        );
      })
      .catch((err) => actif && setErreur(err.message || "Impossible de charger le référentiel expert."))
      .finally(() => actif && setChargement(false));
    return () => {
      actif = false;
    };
  }, []);

  const executer = async (cle, action, message) => {
    setEnCours(cle);
    setErreur("");
    setSucces("");
    try {
      await action();
      if (message) setSucces(message);
      await charger();
    } catch (err) {
      setErreur(err.message || "L'opération a échoué.");
    } finally {
      setEnCours(null);
    }
  };

  const lireFichier = (fichier, appliquer) => {
    if (!fichier) return;
    if (!fichier.name.toLowerCase().endsWith(".json")) {
      setErreur("Format non accepté. Le système expert attend un fichier .json.");
      return;
    }
    const lecteur = new FileReader();
    lecteur.onload = () => appliquer(String(lecteur.result ?? ""));
    lecteur.onerror = () => setErreur("Impossible de lire le fichier.");
    lecteur.readAsText(fichier, "utf-8");
  };

  const creer = () =>
    executer(
      "creation",
      async () => {
        await creerDocumentExpert(nouveau);
        setNouveau(vide);
        setAfficherFormulaire(false);
      },
      "Document expert ajouté. Les règles sont maintenant prises en compte par le moteur d'inférence.",
    );

  const enregistrer = (doc) => {
    const edition = editions[doc.id];
    const payload = {
      titre: edition.titre,
      source: edition.source,
      actif: edition.actif,
      ...(edition.contenu.trim() ? { contenu: edition.contenu } : {}),
    };
    return executer(
      `edit-${doc.id}`,
      () => modifierDocumentExpert(doc.id, payload),
      "Document expert mis à jour et règles rechargées.",
    );
  };

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Système expert"
        title="Documents de règles"
        description="Ajoutez des documents de règles SI/ALORS au format JSON. Les règles actives sont fusionnées avec la base existante et utilisées par le moteur d'inférence pour évaluer les symptômes."
      />

      {erreur && <Alert variant="error">{erreur}</Alert>}
      {succes && <Alert variant="success">{succes}</Alert>}
      {chargement && <p className="text-wine-700/60">Chargement…</p>}

      {resume && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="panel p-5 shadow-sm">
            <p className="text-[13px] font-bold uppercase tracking-wider text-wine-700/50">Règles actives</p>
            <p className="mt-1 font-display text-3xl text-wine-900">{resume.nombreRegles}</p>
            <p className="mt-1 text-[13px] text-wine-700/50">Base statique + documents actifs</p>
          </div>
          <div className="panel p-5 shadow-sm sm:col-span-2">
            <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-wine-700/50">Répartition</p>
            <div className="flex flex-wrap gap-2">
              {["ROUGE", "ORANGE", "VERT", "NON_EVALUE"]
                .filter((n) => resume.repartition[n])
                .map((n) => (
                  <span key={n} className="rounded-full bg-blush-100 px-3 py-1 text-[13px] font-bold text-wine-700">
                    {n} : {resume.repartition[n]}
                  </span>
                ))}
            </div>
          </div>
        </div>
      )}

      <div className="panel p-5 shadow-sm">
        <p className="text-[13px] font-bold uppercase tracking-wider text-wine-700/50">Format accepté</p>
        <p className="mt-2 text-sm text-wine-700/80">
          <span className="font-semibold text-wine-900">.json</span> — tableau de règles. Chaque règle doit contenir{" "}
          <code className="rounded bg-blush-100 px-1">id</code>,{" "}
          <code className="rounded bg-blush-100 px-1">niveau</code> (ROUGE, ORANGE, VERT, NON_EVALUE),{" "}
          <code className="rounded bg-blush-100 px-1">conditions</code> (champ + egaleA) et{" "}
          <code className="rounded bg-blush-100 px-1">explication</code>.
        </p>
        <p className="mt-2 text-[13px] text-wine-700/55">
          Champs autorisés : {CHAMPS.join(", ")}.
        </p>
        <details className="mt-3">
          <summary className="cursor-pointer text-[13px] font-bold text-rose-600">Voir un modèle JSON</summary>
          <pre className="mt-2 overflow-auto rounded-xl bg-wine-900 p-4 text-[13px] leading-relaxed text-blush-50">{MODELE_JSON}</pre>
        </details>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setAfficherFormulaire((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600"
        >
          <FilePlus2 size={16} /> Nouveau document expert
        </button>
      </div>

      {afficherFormulaire && (
        <div className="panel p-6 shadow-sm">
          <h3 className="mb-4 font-display text-lg font-medium text-wine-900">Ajouter un document de règles</h3>
          <div className="grid gap-4">
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Titre</span>
              <input value={nouveau.titre} onChange={(e) => setNouveau((a) => ({ ...a, titre: e.target.value }))} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Source / référence</span>
              <input value={nouveau.source} onChange={(e) => setNouveau((a) => ({ ...a, source: e.target.value }))} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" placeholder="Ex. : Protocole interne, OMS..." />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Fichier .json (optionnel)</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => lireFichier(e.target.files?.[0], (contenu) => setNouveau((a) => ({ ...a, contenu })))}
                className="block w-full text-sm text-wine-700 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-4 file:py-2 file:text-[13px] file:font-bold file:text-wine-700 hover:file:bg-blush-200"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Contenu JSON</span>
              <textarea value={nouveau.contenu} onChange={(e) => setNouveau((a) => ({ ...a, contenu: e.target.value }))} rows={12} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 font-mono text-[13px] text-wine-900 outline-none focus:border-rose-400" placeholder={MODELE_JSON} />
            </label>
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={creer} disabled={enCours === "creation"} className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-60">
              <Save size={16} /> {enCours === "creation" ? "Validation…" : "Enregistrer"}
            </button>
            <button onClick={() => setAfficherFormulaire(false)} className="rounded-full px-5 py-2.5 text-sm font-bold text-wine-700/60 transition hover:bg-blush-100">Annuler</button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {documents.map((doc) => {
          const edition = editions[doc.id] ?? {};
          return (
            <div key={doc.id} className="panel p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-medium text-wine-900">{doc.titre}</h3>
                  <p className="text-[13px] text-wine-700/50">
                    {doc.source} · Version {doc.version} · {doc.nombreRegles} règle{doc.nombreRegles > 1 ? "s" : ""}
                    {doc.updatedAt && ` · Mis à jour le ${new Date(doc.updatedAt).toLocaleDateString("fr-FR")}`}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${doc.actif ? "bg-emerald-50 text-emerald-700" : "bg-blush-100 text-wine-700/60"}`}>
                  {doc.actif ? "Actif" : "Inactif"}
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Titre</span>
                  <input value={edition.titre ?? ""} onChange={(e) => setEditions((a) => ({ ...a, [doc.id]: { ...a[doc.id], titre: e.target.value } }))} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Source</span>
                  <input value={edition.source ?? ""} onChange={(e) => setEditions((a) => ({ ...a, [doc.id]: { ...a[doc.id], source: e.target.value } }))} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
                </label>
                <label className="block lg:col-span-2">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Remplacer le contenu JSON (facultatif)</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => lireFichier(e.target.files?.[0], (contenu) => setEditions((a) => ({ ...a, [doc.id]: { ...a[doc.id], contenu } })))}
                    className="mb-2 block w-full text-sm text-wine-700 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-4 file:py-2 file:text-[13px] file:font-bold file:text-wine-700 hover:file:bg-blush-200"
                  />
                  <textarea value={edition.contenu ?? ""} onChange={(e) => setEditions((a) => ({ ...a, [doc.id]: { ...a[doc.id], contenu: e.target.value } }))} rows={5} placeholder="Laissez vide pour conserver les règles actuelles, ou collez un nouveau JSON." className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 font-mono text-[13px] text-wine-900 outline-none focus:border-rose-400" />
                </label>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={() => enregistrer(doc)} disabled={enCours === `edit-${doc.id}`} className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-60">
                  <Save size={15} /> Enregistrer
                </button>
                <button onClick={() => executer(`toggle-${doc.id}`, () => basculerDocumentExpert(doc.id), doc.actif ? "Document désactivé." : "Document activé.")} disabled={enCours === `toggle-${doc.id}`} className="rounded-full border border-blush-200 bg-white px-4 py-2 text-sm font-bold text-wine-700 transition hover:bg-blush-100 disabled:opacity-60">
                  {doc.actif ? "Désactiver" : "Activer"}
                </button>
                <button onClick={() => executer(`delete-${doc.id}`, () => supprimerDocumentExpert(doc.id), "Document expert supprimé.")} disabled={enCours === `delete-${doc.id}`} className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60">
                  <Trash2 size={15} /> Supprimer
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
