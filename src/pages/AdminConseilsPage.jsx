import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import AdminLayout from "../components/AdminLayout.jsx";
import Alert from "../components/Alert.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getAdminReferentiels, enregistrerReferentiel } from "../lib/api.js";

const CLE = "conseils_grossesse";

export default function AdminConseilsPage() {
  const [referentiel, setReferentiel] = useState(null);
  const [contenu, setContenu] = useState("");
  const [actif, setActif] = useState(true);
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  useEffect(() => {
    getAdminReferentiels()
      .then((liste) => {
        const item = (liste || []).find((r) => r.cle === CLE);
        if (item) {
          setReferentiel(item);
          setContenu(JSON.stringify(item.contenu ?? [], null, 2));
          setActif(Boolean(item.actif));
        } else {
          setErreur("Référentiel de conseils introuvable. Rechargez la page après démarrage du serveur.");
        }
      })
      .catch((err) => setErreur(err.message || "Impossible de charger les conseils."))
      .finally(() => setChargement(false));
  }, []);

  const enregistrer = async () => {
    setErreur("");
    setSucces("");
    let valeur;
    try {
      valeur = JSON.parse(contenu);
      if (!Array.isArray(valeur)) throw new Error("Le contenu doit être un tableau JSON.");
    } catch (err) {
      setErreur(`JSON invalide : ${err.message}`);
      return;
    }

    setEnCours(true);
    try {
      const reponse = await enregistrerReferentiel(CLE, {
        libelle: referentiel?.libelle ?? "Conseils par semaine de grossesse",
        contenu: valeur,
        actif,
      });
      setReferentiel((ancien) => ({ ...(ancien ?? {}), ...(reponse ?? {}) }));
      setSucces("Conseils enregistrés. Ils seront affichés aux patientes selon leur semaine de grossesse.");
    } catch (err) {
      setErreur(err.message || "L'enregistrement a échoué.");
    } finally {
      setEnCours(false);
    }
  };

  return (
    <AdminLayout title="Conseils">
      <PageHeader
        eyebrow="Conseils aux patientes"
        title="Conseils par semaine de grossesse"
        description="Ces conseils sont affichés dans l'application mobile selon la semaine de grossesse de la patiente. Ils portent sur l'évolution du bébé, les changements du corps de la maman et les recommandations pratiques."
      />

      {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}
      {succes && <div className="mb-4"><Alert variant="success">{succes}</Alert></div>}
      {chargement && <p className="text-wine-700/60">Chargement…</p>}

      {!chargement && referentiel && (
        <div className="panel p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-medium text-wine-900">{referentiel.libelle}</h2>
              <p className="text-[13px] text-wine-700/50">
                Version {referentiel.version ?? "—"}
                {referentiel.updatedAt && ` · Mis à jour le ${new Date(referentiel.updatedAt).toLocaleDateString("fr-FR")}`}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-wine-700">
              <input type="checkbox" checked={actif} onChange={(e) => setActif(e.target.checked)} className="h-4 w-4 accent-rose-500" />
              Actif
            </label>
          </div>

          <div className="mb-4 rounded-xl bg-blush-50 px-4 py-3 text-[13px] leading-relaxed text-wine-700/70">
            <p className="font-bold text-wine-700">Format attendu (JSON)</p>
            <p className="mt-1">
              Tableau d'objets avec <code className="rounded bg-white px-1">semaineMin</code>,{" "}
              <code className="rounded bg-white px-1">semaineMax</code>,{" "}
              <code className="rounded bg-white px-1">titre</code>,{" "}
              <code className="rounded bg-white px-1">bebe</code>,{" "}
              <code className="rounded bg-white px-1">maman</code>,{" "}
              <code className="rounded bg-white px-1">conseils</code> (tableau de textes).
            </p>
          </div>

          <label className="block">
            <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Contenu (JSON)</span>
            <textarea
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              rows={24}
              className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 font-mono text-[13px] text-wine-900 outline-none focus:border-rose-400"
            />
          </label>

          <button
            onClick={enregistrer}
            disabled={enCours}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-60"
          >
            <Save size={16} /> {enCours ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      )}
    </AdminLayout>
  );
}
