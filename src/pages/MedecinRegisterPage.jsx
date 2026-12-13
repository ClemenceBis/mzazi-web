import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import Alert from "../components/Alert.jsx";
import { registerMedecin } from "../lib/api.js";

const CHAMPS_INITIAUX = {
  nom: "",
  prenom: "",
  email: "",
  password: "",
  specialite: "",
  numeroOrdre: "",
  telephone: "",
};

export default function MedecinRegisterPage() {
  const [champs, setChamps] = useState(CHAMPS_INITIAUX);
  const [erreur, setErreur] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [succes, setSucces] = useState(false);

  const majChamp = (cle) => (e) => setChamps((prev) => ({ ...prev, [cle]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur(null);
    setChargement(true);

    try {
      await registerMedecin(champs);
      setSucces(true);
    } catch (err) {
      setErreur(err.message || "Une erreur est survenue lors de l'inscription");
    } finally {
      setChargement(false);
    }
  };

  if (succes) {
    return (
      <AuthLayout title="Compte créé avec succès" subtitle="Encore une petite étape avant de commencer">
        <Alert variant="warning">
          Votre compte a bien été créé. Il doit maintenant être <strong>validé par un administrateur</strong> avant
          que vous puissiez vous connecter. Vous recevrez un accès dès que votre inscription aura été vérifiée.
        </Alert>
        <Link
          to="/medecin/connexion"
          className="mt-6 block w-full rounded-full bg-rose-500 py-3 text-center font-bold text-blush-50 transition hover:bg-rose-600"
        >
          Retour à la connexion
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Inscription médecin" subtitle="Créez votre compte pour accompagner vos patientes sur Mzazi">
      <form onSubmit={handleSubmit} className="space-y-4">
        {erreur && <Alert variant="error">{erreur}</Alert>}

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Nom" required value={champs.nom} onChange={majChamp("nom")} />
          <FormField label="Prénom" required value={champs.prenom} onChange={majChamp("prenom")} />
        </div>

        <FormField
          label="Email professionnel"
          type="email"
          required
          value={champs.email}
          onChange={majChamp("email")}
        />

        <FormField
          label="Mot de passe"
          type="password"
          required
          minLength={6}
          value={champs.password}
          onChange={majChamp("password")}
        />

        <FormField label="Spécialité" required value={champs.specialite} onChange={majChamp("specialite")} />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            label="Numéro d'ordre"
            required
            value={champs.numeroOrdre}
            onChange={majChamp("numeroOrdre")}
          />
          <FormField label="Téléphone" value={champs.telephone} onChange={majChamp("telephone")} />
        </div>

        <button
          type="submit"
          disabled={chargement}
          className="w-full rounded-full bg-rose-500 py-3.5 font-bold text-blush-50 shadow-lg shadow-rose-500/30 transition hover:bg-rose-600 disabled:opacity-60"
        >
          {chargement ? "Création en cours…" : "Créer mon compte"}
        </button>

        <p className="text-center text-sm text-wine-700/70">
          Déjà un compte ?{" "}
          <Link to="/medecin/connexion" className="font-semibold text-rose-500 hover:underline">
            Connectez-vous
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
