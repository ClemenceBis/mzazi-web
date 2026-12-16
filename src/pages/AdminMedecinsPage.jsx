import { useCallback, useEffect, useState } from "react";
import { Check, X, UserCheck } from "lucide-react";
import AdminLayout from "../components/AdminLayout.jsx";
import Alert from "../components/Alert.jsx";
import { getMedecinsEnAttente, validerMedecin, rejeterMedecin } from "../lib/api.js";

export default function AdminMedecinsPage() {
  const [medecins, setMedecins] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [enCours, setEnCours] = useState(null);

  const charger = useCallback(() => {
    getMedecinsEnAttente()
      .then(setMedecins)
      .catch((err) => setErreur(err.message || "Impossible de charger les demandes."))
      .finally(() => setChargement(false));
  }, []);

  useEffect(() => { charger(); }, [charger]);

  const traiter = async (medecin, action) => {
    if (action === "rejeter" && !window.confirm(`Rejeter la demande de Dr ${medecin.prenom} ${medecin.nom} ?`)) return;
    setEnCours(`${medecin.id}-${action}`);
    setErreur("");
    setSucces("");
    try {
      const reponse = action === "valider" ? await validerMedecin(medecin.id) : await rejeterMedecin(medecin.id);
      setSucces(reponse?.message ?? (action === "valider" ? "Médecin validé." : "Demande rejetée."));
      setChargement(true);
      charger();
    } catch (err) {
      setErreur(err.message || "L'action a échoué.");
    } finally {
      setEnCours(null);
    }
  };

  return (
    <AdminLayout title="Médecins en attente">
      {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}
      {succes && <div className="mb-4"><Alert variant="success">{succes}</Alert></div>}

      <div className="panel overflow-hidden">
        {chargement && <p className="px-6 py-8 text-center text-wine-700/60">Chargement…</p>}

        {!chargement && medecins.length === 0 && (
          <p className="flex items-center justify-center gap-2 px-6 py-10 text-wine-700/60">
            <UserCheck size={18} /> Aucun médecin en attente de validation.
          </p>
        )}

        {!chargement && medecins.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-blush-100 text-[13px] font-semibold uppercase tracking-wide text-wine-700/50">
                  <th className="px-6 py-3">Médecin</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Inscription</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {medecins.map((medecin) => (
                  <tr key={medecin.id} className="border-b border-blush-50 last:border-0">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-wine-900">Dr {medecin.prenom} {medecin.nom}</p>
                      <p className="text-[13px] text-wine-700/50">{medecin.specialite || "Spécialité non renseignée"}</p>
                      <p className="text-[13px] text-wine-700/50">N° d'ordre : {medecin.numeroOrdre || "—"}</p>
                    </td>
                    <td className="px-6 py-4 text-wine-700/70">
                      <p>{medecin.user?.email ?? "—"}</p>
                      <p className="text-[13px]">{medecin.telephone || ""}</p>
                    </td>
                    <td className="px-6 py-4 text-wine-700/60">
                      {new Date(medecin.user?.createdAt ?? medecin.dateInscription).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => traiter(medecin, "valider")}
                          disabled={Boolean(enCours)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                        >
                          <Check size={14} /> {enCours === `${medecin.id}-valider` ? "Validation…" : "Valider"}
                        </button>
                        <button
                          onClick={() => traiter(medecin, "rejeter")}
                          disabled={Boolean(enCours)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 px-4 py-2 text-[13px] font-bold text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          <X size={14} /> Rejeter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
