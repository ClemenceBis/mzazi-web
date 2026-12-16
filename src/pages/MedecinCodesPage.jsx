import { useEffect, useState } from "react";
import { Check, Copy, Plus, Ticket } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Alert from "../components/Alert.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { creerCodeInvitation, getCodesInvitation } from "../lib/api.js";
import { formaterDate } from "../lib/format.js";

export default function MedecinCodesPage() {
  const [codes, setCodes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [creation, setCreation] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [codeCopie, setCodeCopie] = useState(null);

  useEffect(() => {
    getCodesInvitation()
      .then(setCodes)
      .catch((err) => setErreur(err?.message || "Impossible de charger les codes d'invitation."))
      .finally(() => setChargement(false));
  }, []);

  const charger = () =>
    getCodesInvitation()
      .then(setCodes)
      .catch((err) => setErreur(err?.message || "Impossible de recharger les codes."));

  const handleCreer = async () => {
    setCreation(true);
    setErreur("");
    setSucces("");
    try {
      await creerCodeInvitation();
      await charger();
      setSucces("Nouveau code d'invitation généré.");
    } catch (err) {
      setErreur(err?.message || "Impossible de générer un code.");
    } finally {
      setCreation(false);
    }
  };

  const copier = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCodeCopie(code);
      setTimeout(() => setCodeCopie(null), 2000);
    } catch {
      setErreur("Le presse-papiers est indisponible dans ce navigateur.");
    }
  };

  return (
    <DashboardLayout title="Codes d'invitation">
      <PageHeader
        eyebrow="Admission des patientes"
        title="Codes d'invitation"
        description="Chaque code permet à une patiente de créer son compte et de se lier à votre suivi. Il reste valable sept jours."
        actions={
          <button type="button" onClick={handleCreer} disabled={creation} className="btn-primary">
            <Plus size={16} />
            {creation ? "Génération…" : "Générer un nouveau code"}
          </button>
        }
      />

      {erreur && <div className="mb-4"><Alert>{erreur}</Alert></div>}
      {succes && <div className="mb-4"><Alert variant="success">{succes}</Alert></div>}

      {chargement && <Card className="space-y-3 p-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</Card>}

      {!chargement && codes.length === 0 && (
        <EmptyState
          icon={Ticket}
          title="Aucun code généré"
          description="Créez un code d'invitation pour permettre à une patiente de rejoindre votre suivi."
        />
      )}

      {!chargement && codes.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="table-head border-b border-line bg-blush-50/60">
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3">Expire le</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {codes.map((code) => {
                  const expire = new Date(code.dateExpiration) < new Date();
                  const disponible = !code.utilise && !expire;
                  return (
                    <tr key={code.id} className="transition hover:bg-blush-50/50">
                      <td className="px-5 py-4 font-mono font-bold tracking-wide text-wine-900">{code.code}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[13px] font-bold ${
                          code.utilise ? "bg-blush-100 text-wine-700/60"
                            : expire ? "bg-rose-50 text-rose-600"
                              : "bg-emerald-50 text-emerald-700"
                        }`}>
                          {code.utilise ? "Utilisé" : expire ? "Expiré" : "Disponible"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-wine-700/60">{formaterDate(code.dateExpiration)}</td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => copier(code.code)}
                          disabled={!disponible}
                          className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-rose-500 hover:underline disabled:cursor-not-allowed disabled:text-wine-700/30 disabled:no-underline"
                        >
                          {codeCopie === code.code ? <Check size={14} /> : <Copy size={14} />}
                          {codeCopie === code.code ? "Copié" : "Copier"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
