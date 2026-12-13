import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import Alert from "../components/Alert.jsx";
import { loginMedecin } from "../lib/api.js";
import { saveSession } from "../lib/auth.js";

export default function MedecinLoginPage({ roleAttendu = "MEDECIN" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const estAdmin = roleAttendu === "ADMIN";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [chargement, setChargement] = useState(false);
  const [alerte, setAlerte] = useState(null); // { variant, message }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlerte(null);
    setChargement(true);

    try {
      const data = await loginMedecin({ email, password });
      saveSession(data.token, data.role, data.profil);
      const accueil = data.role === "ADMIN" ? "/admin/tableau-de-bord" : "/medecin/tableau-de-bord";
      const from = location.state?.from;
      const retourAutorise = typeof from === "string" && (
        (estAdmin && from.startsWith("/admin/")) || (!estAdmin && from.startsWith("/medecin/"))
      );
      navigate(retourAutorise ? from : accueil, { replace: true });
    } catch (err) {
      setAlerte(interpreterErreur(err, estAdmin));
    } finally {
      setChargement(false);
    }
  };

  return (
    <AuthLayout
      title={estAdmin ? "Connexion administrateur" : "Connexion"}
      subtitle={estAdmin ? "Accédez à l'administration Mzazi" : "Accédez à votre espace Mzazi"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {alerte && <Alert variant={alerte.variant}>{alerte.message}</Alert>}

        <FormField
          label="Adresse email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <FormField
          label="Mot de passe"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          disabled={chargement}
          className="btn-primary w-full py-3.5"
        >
          {chargement ? "Connexion en cours…" : "Se connecter"}
        </button>

        {!estAdmin && (
          <p className="text-center text-sm text-wine-700/70">
            Pas encore de compte ?{" "}
            <Link to="/medecin/inscription" className="font-semibold text-rose-500 hover:underline">
              Inscrivez-vous
            </Link>
          </p>
        )}

        {!estAdmin && (
          <p className="text-center text-sm text-wine-700/60">
            <Link to="/admin/connexion" className="font-semibold text-wine-700/70 transition hover:text-rose-600">
              Se connecter en tant qu’administrateur
            </Link>
          </p>
        )}
      </form>
    </AuthLayout>
  );
}

// Traduit l'erreur reçue de l'API en message clair pour l'utilisateur
function interpreterErreur(err, estAdmin) {
  const message = err.message || "";

  if (err.status === 403 && message.includes("attente de validation")) {
    return {
      variant: "warning",
      message:
        "Votre compte est en attente de validation par un administrateur. Vous ne pouvez pas encore vous connecter — vous serez notifié dès que votre compte sera validé.",
    };
  }

  if (err.status === 403 && message.includes("rejetée")) {
    return {
      variant: "error",
      message: "Votre demande d'inscription a été rejetée. Contactez l'administration pour plus d'informations.",
    };
  }

  if (err.status === 403 && message.includes("désactivé")) {
    return {
      variant: "error",
      message: "Ce compte a été désactivé. Contactez l'administration pour plus d'informations.",
    };
  }

  return {
    variant: "error",
    message: estAdmin
      ? "Identifiants administrateur incorrects."
      : "Email ou mot de passe incorrect. Si vous n'avez pas encore de compte, inscrivez-vous ci-dessous.",
  };
}
