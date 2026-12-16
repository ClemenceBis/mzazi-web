import { useEffect, useState } from "react";
import { BookOpen, Save } from "lucide-react";
import Alert from "./Alert.jsx";
import PageHeader from "./PageHeader.jsx";
import { getAdminReferentiels, enregistrerReferentiel } from "../lib/api.js";

const afficherContenu = (referentiel) =>
  referentiel.cle === "symptomes"
    ? JSON.stringify(referentiel.contenu ?? {}, null, 2)
    : String(referentiel.contenu ?? "");

const initialiserEdition = (referentiel) => ({
  libelle: referentiel.libelle ?? "",
  contenu: afficherContenu(referentiel),
  actif: Boolean(referentiel.actif),
  erreur: "",
});

export default function ReferentielsApplicatifsSection() {
  const [referentiels, setReferentiels] = useState([]);
  const [editions, setEditions] = useState({});
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [enCours, setEnCours] = useState(null);

  useEffect(() => {
    getAdminReferentiels()
      .then((donnees) => {
        setReferentiels(donnees);
        setEditions(Object.fromEntries(donnees.map((item) => [item.cle, initialiserEdition(item)])));
      })
      .catch((err) => setErreur(err.message || "Impossible de charger les référentiels."))
      .finally(() => setChargement(false));
  }, []);

  const maj = (cle, champ, valeur) =>
    setEditions((ancien) => ({ ...ancien, [cle]: { ...ancien[cle], [champ]: valeur, erreur: "" } }));

  const enregistrer = async (referentiel) => {
    const edition = editions[referentiel.cle];
    let contenu = edition.contenu;

    if (referentiel.cle === "symptomes") {
      try {
        contenu = JSON.parse(edition.contenu);
        if (contenu === null || typeof contenu !== "object") throw new Error("objet ou tableau attendu");
      } catch (err) {
        maj(referentiel.cle, "erreur", `JSON invalide : ${err.message}. Vérifiez la syntaxe avant d'enregistrer.`);
        return;
      }
    }

    setEnCours(referentiel.cle);
    setErreur("");
    setSucces("");
    try {
      const payload = { libelle: edition.libelle, contenu, actif: edition.actif };
      const reponse = await enregistrerReferentiel(referentiel.cle, payload);
      setReferentiels((anciens) =>
        anciens.map((item) => (item.cle === referentiel.cle ? { ...item, ...(reponse ?? payload) } : item)),
      );
      setSucces(`Référentiel « ${edition.libelle} » enregistré.`);
    } catch (err) {
      maj(referentiel.cle, "erreur", err.message || "L'enregistrement a échoué.");
    } finally {
      setEnCours(null);
    }
  };

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Données de référence"
        title="Référentiels applicatifs"
        description="Listes et calendriers utilisés par l'application : symptômes surveillés, contacts prénatals et conseils par trimestre."
      />

      {erreur && <Alert variant="error">{erreur}</Alert>}
      {succes && <Alert variant="success">{succes}</Alert>}
      {chargement && <p className="text-wine-700/60">Chargement des référentiels…</p>}

      {!chargement && referentiels.length === 0 && (
        <p className="flex items-center justify-center gap-2 panel px-6 py-10 text-wine-700/60 shadow-sm">
          <BookOpen size={18} /> Aucun référentiel disponible.
        </p>
      )}

      <div className="space-y-6">
        {referentiels.map((referentiel) => {
          const edition = editions[referentiel.cle];
          if (!edition) return null;
          const estSymptomes = referentiel.cle === "symptomes";

          return (
            <div key={referentiel.id ?? referentiel.cle} className="panel p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-medium text-wine-900">{referentiel.libelle}</h3>
                  <p className="text-[13px] text-wine-700/50">
                    Clé : {referentiel.cle} · Version {referentiel.version ?? "—"}
                    {referentiel.updatedAt && ` · Mis à jour le ${new Date(referentiel.updatedAt).toLocaleDateString("fr-FR")}`}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold text-wine-700">
                  <input
                    type="checkbox"
                    checked={edition.actif}
                    onChange={(e) => maj(referentiel.cle, "actif", e.target.checked)}
                    className="h-4 w-4 accent-rose-500"
                  />
                  Actif
                </label>
              </div>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <label className="block">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">Libellé</span>
                  <input
                    value={edition.libelle}
                    onChange={(e) => maj(referentiel.cle, "libelle", e.target.value)}
                    className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[13px] font-bold text-wine-700/70">
                    Contenu {estSymptomes && "(JSON)"}
                  </span>
                  <textarea
                    value={edition.contenu}
                    onChange={(e) => maj(referentiel.cle, "contenu", e.target.value)}
                    rows={estSymptomes ? 12 : 6}
                    className={`w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-wine-900 outline-none focus:border-rose-400 ${
                      estSymptomes ? "font-mono text-[13px]" : ""
                    }`}
                  />
                </label>
              </div>

              {edition.erreur && <p className="mt-3 text-sm font-medium text-rose-500">{edition.erreur}</p>}

              <button
                onClick={() => enregistrer(referentiel)}
                disabled={enCours === referentiel.cle}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-60"
              >
                <Save size={16} />
                {enCours === referentiel.cle ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
