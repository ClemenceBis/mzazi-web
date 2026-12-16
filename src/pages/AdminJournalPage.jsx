import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import AdminLayout from "../components/AdminLayout.jsx";
import Alert from "../components/Alert.jsx";
import { getAdminJournal } from "../lib/api.js";

function formaterDate(valeur) {
  if (!valeur) return "—";
  return new Date(valeur).toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formaterDetails(details) {
  if (details === null || details === undefined || details === "") return "—";
  if (typeof details === "string") return details;
  try {
    return JSON.stringify(details);
  } catch {
    return String(details);
  }
}

export default function AdminJournalPage() {
  const [entrees, setEntrees] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    getAdminJournal(100)
      .then(setEntrees)
      .catch((err) => setErreur(err.message || "Impossible de charger le journal."))
      .finally(() => setChargement(false));
  }, []);

  const entreesTriees = [...entrees].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <AdminLayout title="Journal d'activité">
      {erreur && <Alert variant="error">{erreur}</Alert>}

      <div className="panel overflow-hidden">
        {chargement && <p className="px-6 py-8 text-center text-wine-700/60">Chargement…</p>}

        {!chargement && entrees.length === 0 && (
          <p className="flex items-center justify-center gap-2 px-6 py-10 text-wine-700/60">
            <ScrollText size={18} /> Aucune activité enregistrée.
          </p>
        )}

        {!chargement && entrees.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-blush-100 text-[13px] font-semibold uppercase tracking-wide text-wine-700/50">
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Action</th>
                  <th className="px-6 py-3">Entité</th>
                  <th className="px-6 py-3">Détails</th>
                  <th className="px-6 py-3">Utilisateur</th>
                </tr>
              </thead>
              <tbody>
                {entreesTriees.map((entree) => (
                  <tr key={entree.id} className="border-b border-blush-50 last:border-0">
                    <td className="whitespace-nowrap px-6 py-4 text-wine-700/60">{formaterDate(entree.createdAt)}</td>
                    <td className="px-6 py-4 font-semibold text-wine-900">{entree.action}</td>
                    <td className="px-6 py-4 text-wine-700/70">
                      {entree.entite}
                      {entree.entiteId && <span className="block text-[13px] text-wine-700/40">#{entree.entiteId}</span>}
                    </td>
                    <td className="max-w-md break-words px-6 py-4 text-[13px] text-wine-700/70">{formaterDetails(entree.details)}</td>
                    <td className="px-6 py-4 text-wine-700/70">{entree.userEmail ?? entree.utilisateurId ?? "—"}</td>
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
