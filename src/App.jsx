import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import OnboardingCarousel from "./components/OnboardingCarousel.jsx";
import MedecinRegisterPage from "./pages/MedecinRegisterPage.jsx";
import MedecinLoginPage from "./pages/MedecinLoginPage.jsx";
import MedecinDashboardPage from "./pages/MedecinDashboardPage.jsx";
import MedecinPatientesPage from "./pages/MedecinPatientesPage.jsx";
import MedecinCodesPage from "./pages/MedecinCodesPage.jsx";
import MedecinAlertesPage from "./pages/MedecinAlertesPage.jsx";
import MedecinConsultationsPage from "./pages/MedecinConsultationsPage.jsx";
import PatientDetailPage from "./pages/PatientDetailPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AdminMedecinsPage from "./pages/AdminMedecinsPage.jsx";
import AdminUtilisateursPage from "./pages/AdminUtilisateursPage.jsx";
import AdminJournalPage from "./pages/AdminJournalPage.jsx";
import AdminReferentielsPage from "./pages/AdminReferentielsPage.jsx";
import AdminConseilsPage from "./pages/AdminConseilsPage.jsx";
import { clearSession, getToken, getRole, isAuthenticated } from "./lib/auth.js";

const ACCUEIL_PAR_ROLE = { ADMIN: "/admin/tableau-de-bord", MEDECIN: "/medecin/tableau-de-bord" };

function OnboardingRoute() {
  const navigate = useNavigate();
  const accueil = getToken() && isAuthenticated() ? ACCUEIL_PAR_ROLE[getRole()] : null;
  if (accueil) return <Navigate to={accueil} replace />;
  return <OnboardingCarousel onFinish={() => navigate("/medecin/connexion")} />;
}

function RequireAuth({ roles, children }) {
  const role = getRole();
  const location = useLocation();

  if (!getToken() || !isAuthenticated()) {
    return <Navigate to="/medecin/connexion" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (!roles.includes(role)) {
    clearSession();
    return <Navigate to="/medecin/connexion" replace />;
  }
  return children;
}

function AccueilAPrincipal() {
  return <Navigate to={ACCUEIL_PAR_ROLE[getRole()] ?? "/medecin/connexion"} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<OnboardingRoute />} />
        <Route path="/medecin/inscription" element={<MedecinRegisterPage />} />
        <Route path="/medecin/connexion" element={<MedecinLoginPage />} />
        <Route path="/admin/connexion" element={<MedecinLoginPage roleAttendu="ADMIN" />} />

        <Route path="/medecin/tableau-de-bord" element={<RequireAuth roles={["MEDECIN"]}><MedecinDashboardPage /></RequireAuth>} />
        <Route path="/medecin/patientes" element={<RequireAuth roles={["MEDECIN"]}><MedecinPatientesPage /></RequireAuth>} />
        <Route path="/medecin/alertes" element={<RequireAuth roles={["MEDECIN"]}><MedecinAlertesPage /></RequireAuth>} />
        <Route path="/medecin/consultations-prenatales" element={<RequireAuth roles={["MEDECIN"]}><MedecinConsultationsPage /></RequireAuth>} />
        <Route path="/medecin/codes-invitation" element={<RequireAuth roles={["MEDECIN"]}><MedecinCodesPage /></RequireAuth>} />
        <Route path="/medecin/patientes/:patienteId" element={<RequireAuth roles={["MEDECIN"]}><PatientDetailPage /></RequireAuth>} />

        <Route path="/admin/tableau-de-bord" element={<RequireAuth roles={["ADMIN"]}><AdminDashboardPage /></RequireAuth>} />
        <Route path="/admin/medecins" element={<RequireAuth roles={["ADMIN"]}><AdminMedecinsPage /></RequireAuth>} />
        <Route path="/admin/utilisateurs" element={<RequireAuth roles={["ADMIN"]}><AdminUtilisateursPage /></RequireAuth>} />
        <Route path="/admin/journal" element={<RequireAuth roles={["ADMIN"]}><AdminJournalPage /></RequireAuth>} />
        <Route path="/admin/referentiels" element={<RequireAuth roles={["ADMIN"]}><AdminReferentielsPage /></RequireAuth>} />
        <Route path="/admin/conseils" element={<RequireAuth roles={["ADMIN"]}><AdminConseilsPage /></RequireAuth>} />
        <Route path="/admin/documents" element={<Navigate to="/admin/referentiels?section=chatbot" replace />} />

        <Route path="*" element={<AccueilAPrincipal />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
