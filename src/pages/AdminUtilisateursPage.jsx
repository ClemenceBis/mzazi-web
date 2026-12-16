import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, ShieldOff, Trash2, Users } from "lucide-react";
import AdminLayout from "../components/AdminLayout.jsx";
import Alert from "../components/Alert.jsx";
import { getAdminUtilisateurs, toggleUtilisateurActif, supprimerUtilisateur } from "../lib/api.js";

const FILTRES = [
  { valeur: "", label: "Tous" },
  { valeur: "MEDECIN", label: "Médecins" },
  { valeur: "PATIENTE", label: "Patientes" },
  { valeur: "ADMIN", label: "Administrateurs" },
];

const STATUTS = {
  VALIDE: "bg-emerald-50 text-emerald-700",
  EN_ATTENTE: "bg-amber-50 text-amber-700",
  REJETE: "bg-rose-50 text-rose-600",
};

export default function AdminUtilisateursPage() {
  const [role, setRole] = useState("");
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [enCours, setEnCours] = useState(null);

  const charger = useCallback((filtre) => {
    getAdminUtilisateurs(filtre)
      .then(setUtilisateurs)
      .catch((err) => setErreur(err.message || "Impossible de charger les utilisateurs."))
      .finally(() => setChargement(false));
  }, []);

  useEffect(() => { charger(role); }, [charger, role]);

  const changerFiltre = (filtre) => {
    setErreur("");
    setChargement(true);
    setRole(filtre);
  };

  const agir = async (utilisateur, action) => {
    if (action === "supprimer" && !window.confirm(`Supprimer définitivement le compte de ${utilisateur.email} ?`)) return;
    setEnCours(`${utilisateur.id}-${action}`);
    setErreur("");
    setSucces("");
    try {
      const reponse = action === "actif"
        ? await toggleUtilisateurActif(utilisateur.id)
        : await supprimerUtilisateur(utilisateur.id);
      setSucces(reponse?.message ?? "Opération effectuée.");
      setChargement(true);
      charger(role);
    } catch (err) {
      setErreur(err.message || "L'action a échoué.");
    } finally {
      setEnCours(null);
    }
  };

  return (
    <AdminLayout title="Utilisateurs">
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTRES.map((filtre) => (
          <button
            key={filtre.label}
            onClick={() => changerFiltre(filtre.valeur)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              role === filtre.valeur ? "bg-rose-500 text-blush-50" : "bg-white text-wine-700 hover:bg-blush-100"
            }`}
          >
            {filtre.label}
          </button>
        ))}
      </div>

      {erreur && <div className="mb-4"><Alert variant="error">{erreur}</Alert></div>}
      {succes && <div className="mb-4"><Alert variant="success">{succes}</Alert></div>}

      <div className="panel overflow-hidden">
        {chargement && <p className="px-6 py-8 text-center text-wine-700/60">Chargement…</p>}

        {!chargement && utilisateurs.length === 0 && (
          <p className="flex items-center justify-center gap-2 px-6 py-10 text-wine-700/60">
            <Users size={18} /> Aucun utilisateur pour ce filtre.
          </p>
        )}

        {!chargement && utilisateurs.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="border-b border-blush-100 text-[13px] font-semibold uppercase tracking-wide text-wine-700/50">
                  <th className="px-6 py-3">Utilisateur</th>
                  <th className="px-6 py-3">Rôle</th>
                  <th className="px-6 py-3">Validation</th>
                  <th className="px-6 py-3">Compte</th>
                  <th className="px-6 py-3">Créé le</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {utilisateurs.map((utilisateur) => (
                  <tr key={utilisateur.id} className="border-b border-blush-50 last:border-0">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-wine-900">
                        {utilisateur.profil?.prenom} {utilisateur.profil?.nom}
                      </p>
                      <p className="text-[13px] text-wine-700/50">{utilisateur.email}</p>
                    </td>
                    <td className="px-6 py-4 text-wine-700/70">{utilisateur.role}</td>
                    <td className="px-6 py-4">
                      {utilisateur.statutValidation ? (
                        <span className={`rounded-full px-2.5 py-1 text-[13px] font-semibold ${STATUTS[utilisateur.statutValidation] ?? "bg-blush-100 text-wine-700"}`}>
                          {utilisateur.statutValidation.replace("_", " ")}
                        </span>
                      ) : <span className="text-wine-700/40">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[13px] font-semibold ${utilisateur.isActive ? "text-emerald-600" : "text-rose-500"}`}>
                        {utilisateur.isActive ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-wine-700/60">
                      {new Date(utilisateur.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => agir(utilisateur, "actif")}
                          disabled={Boolean(enCours)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-blush-200 px-3 py-2 text-[13px] font-bold text-wine-700 transition hover:border-rose-400 hover:text-rose-500 disabled:opacity-50"
                        >
                          {utilisateur.isActive ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                          {utilisateur.isActive ? "Désactiver" : "Activer"}
                        </button>
                        <button
                          onClick={() => agir(utilisateur, "supprimer")}
                          disabled={Boolean(enCours)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 px-3 py-2 text-[13px] font-bold text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Trash2 size={14} /> Supprimer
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
