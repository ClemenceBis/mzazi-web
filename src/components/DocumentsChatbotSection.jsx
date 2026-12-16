import { useEffect, useState } from "react";
import { BookOpenText, FilePlus2, RefreshCw, Save, Sparkles, Trash2 } from "lucide-react";
import Alert from "./Alert.jsx";
import PageHeader from "./PageHeader.jsx";
import {
  getDocumentsChatbot,
  creerDocumentChatbot,
  modifierDocumentChatbot,
  basculerDocumentChatbot,
  vectoriserDocumentChatbot,
  revectoriserDocumentsChatbot,
  supprimerDocumentChatbot,
} from "../lib/api.js";

const formulaireVide = { titre: "", source: "", contenu: "", actif: true };

export default function DocumentsChatbotSection() {
  const [documents, setDocuments] = useState([]);
  const [nouveau, setNouveau] = useState(formulaireVide);
  const [editions, setEditions] = useState({});
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(null);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const charger = () =>
    getDocumentsChatbot()
      .then((donnees) => {
        setDocuments(donnees);
        setEditions(
          Object.fromEntries(
            donnees.map((document) => [
              document.id,
              { titre: document.titre, source: document.source, contenu: "", actif: document.actif },
            ]),
          ),
        );
      })
      .catch((err) => setErreur(err.message || "Impossible de charger la base documentaire."))
      .finally(() => setChargement(false));

  useEffect(() => {
    charger();
  }, []);

  const majNouveau = (champ, valeur) => setNouveau((ancien) => ({ ...ancien, [champ]: valeur }));
  const majEdition = (id, champ, valeur) =>
    setEditions((ancien) => ({ ...ancien, [id]: { ...ancien[id], [champ]: valeur } }));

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
    if (!fichier.name.toLowerCase().endsWith(".md")) {
      setErreur("Format non accepté. Le chatbot attend un fichier .md (Markdown).");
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
        await creerDocumentChatbot(nouveau);
        setNouveau(formulaireVide);
        setAfficherFormulaire(false);
      },
      "Document ajouté, découpé et vectorisé.",
    );

  const enregistrer = (document) => {
    const edition = editions[document.id];
    const payload = {
      titre: edition.titre,
      source: edition.source,
      actif: edition.actif,
      ...(edition.contenu.trim() ? { contenu: edition.contenu } : {}),
    };
    return executer(
      `edit-${document.id}`,
      () => modifierDocumentChatbot(document.id, payload),
      "Document mis à jour et re-vectorisé.",
    );
  };

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Chatbot RAG"
        title="Documents du chatbot"
        description="Ajoutez des documents en Markdown. Ils sont découpés, vectorisés et utilisés par l'assistant pour répondre aux questions des patientes."
      />

      {erreur && <Alert variant="error">{erreur}</Alert>}
      {succes && <Alert variant="success">{succes}</Alert>}

      <div className="panel p-5 shadow-sm">
        <p className="text-[13px] font-bold uppercase tracking-wider text-wine-700/50">Format accepté</p>
        <p className="mt-2 text-sm text-wine-700/80">
          <span className="font-semibold text-wine-900">.md</span> — fichier Markdown contenant le texte de connaissance.
          Le contenu est découpé en segments puis vectorisé pour la recherche par similarité.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setAfficherFormulaire((valeur) => !valeur)}
          className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600"
        >
          <FilePlus2 size={16} /> Nouveau document
        </button>
        <button
          onClick={() => executer("revectoriser", revectoriserDocumentsChatbot, "Tous les documents ont été re-vectorisés.")}
          disabled={enCours === "revectoriser"}
          className="inline-flex items-center gap-2 rounded-full border border-blush-200 bg-white px-5 py-2.5 text-sm font-bold text-wine-700 transition hover:bg-blush-100 disabled:opacity-60"
        >
          <RefreshCw size={16} className={enCours === "revectoriser" ? "animate-spin" : ""} /> Tout re-vectoriser
        </button>
      </div>

      {afficherFormulaire && (
        <div className="panel p-6 shadow-sm">
          <h3 className="mb-4 font-display text-lg font-medium text-wine-900">Ajouter un document</h3>
          <div className="grid gap-4">
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Titre</span>
              <input value={nouveau.titre} onChange={(e) => majNouveau("titre", e.target.value)} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Source</span>
              <input value={nouveau.source} onChange={(e) => majNouveau("source", e.target.value)} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Fichier .md (optionnel)</span>
              <input
                type="file"
                accept=".md,text/markdown"
                onChange={(e) => lireFichier(e.target.files?.[0], (contenu) => majNouveau("contenu", contenu))}
                className="block w-full text-sm text-wine-700 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-4 file:py-2 file:text-[13px] file:font-bold file:text-wine-700 hover:file:bg-blush-200"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Contenu Markdown</span>
              <textarea value={nouveau.contenu} onChange={(e) => majNouveau("contenu", e.target.value)} rows={10} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" placeholder="# Titre&#10;&#10;Contenu du document..." />
            </label>
          </div>
          <div className="mt-5 flex gap-3">
            <button onClick={creer} disabled={enCours === "creation"} className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-60">
              <Save size={16} /> {enCours === "creation" ? "Vectorisation…" : "Enregistrer"}
            </button>
            <button onClick={() => setAfficherFormulaire(false)} className="rounded-full px-5 py-2.5 text-sm font-bold text-wine-700/60 transition hover:bg-blush-100">Annuler</button>
          </div>
        </div>
      )}

      {chargement && <p className="text-wine-700/60">Chargement de la base documentaire…</p>}
      {!chargement && documents.length === 0 && (
        <p className="flex items-center justify-center gap-2 panel px-6 py-10 text-wine-700/60 shadow-sm">
          <BookOpenText size={18} /> Aucun document dans la base.
        </p>
      )}

      <div className="space-y-6">
        {documents.map((document) => {
          const edition = editions[document.id] ?? {};
          return (
            <div key={document.id} className="panel p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-medium text-wine-900">{document.titre}</h3>
                  <p className="text-[13px] text-wine-700/50">
                    {document.source} · Version {document.version} · {document.nombreChunks} segments
                    {document.modeles?.length > 0 && ` · ${document.modeles.join(", ")}`}
                    {document.updatedAt && ` · Mis à jour le ${new Date(document.updatedAt).toLocaleDateString("fr-FR")}`}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${document.actif ? "bg-emerald-50 text-emerald-700" : "bg-blush-100 text-wine-700/60"}`}>
                  {document.actif ? "Actif" : "Inactif"}
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Titre</span>
                  <input value={edition.titre ?? ""} onChange={(e) => majEdition(document.id, "titre", e.target.value)} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Source</span>
                  <input value={edition.source ?? ""} onChange={(e) => majEdition(document.id, "source", e.target.value)} className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
                </label>
                <label className="block lg:col-span-2">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Remplacer le contenu (facultatif, .md)</span>
                  <input
                    type="file"
                    accept=".md,text/markdown"
                    onChange={(e) => lireFichier(e.target.files?.[0], (contenu) => majEdition(document.id, "contenu", contenu))}
                    className="mb-2 block w-full text-sm text-wine-700 file:mr-3 file:rounded-full file:border-0 file:bg-blush-100 file:px-4 file:py-2 file:text-[13px] file:font-bold file:text-wine-700 hover:file:bg-blush-200"
                  />
                  <textarea value={edition.contenu ?? ""} onChange={(e) => majEdition(document.id, "contenu", e.target.value)} rows={5} placeholder="Laissez vide pour conserver le contenu actuel." className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400" />
                </label>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={() => enregistrer(document)} disabled={enCours === `edit-${document.id}`} className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-60">
                  <Save size={15} /> Enregistrer
                </button>
                <button onClick={() => executer(`vector-${document.id}`, () => vectoriserDocumentChatbot(document.id), "Document re-vectorisé.")} disabled={enCours === `vector-${document.id}`} className="inline-flex items-center gap-2 rounded-full border border-blush-200 bg-white px-4 py-2 text-sm font-bold text-wine-700 transition hover:bg-blush-100 disabled:opacity-60">
                  <Sparkles size={15} /> Re-vectoriser
                </button>
                <button onClick={() => executer(`toggle-${document.id}`, () => basculerDocumentChatbot(document.id), document.actif ? "Document désactivé." : "Document activé.")} disabled={enCours === `toggle-${document.id}`} className="rounded-full border border-blush-200 bg-white px-4 py-2 text-sm font-bold text-wine-700 transition hover:bg-blush-100 disabled:opacity-60">
                  {document.actif ? "Désactiver" : "Activer"}
                </button>
                <button onClick={() => executer(`delete-${document.id}`, () => supprimerDocumentChatbot(document.id), "Document supprimé.")} disabled={enCours === `delete-${document.id}`} className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60">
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
