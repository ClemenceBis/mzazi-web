import { clearSession, getRole, getToken } from "./auth.js";


const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || "Une erreur est survenue");
    err.status = res.status;
    throw err;
  }

  return data;
}

export function registerMedecin(payload) {
  return request("/auth/register/medecin", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginMedecin(payload) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}


async function requestAuth(path, options = {}) {
  try {
    return await request(path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${getToken()}`,
      },
    });
  } catch (err) {
    // Un token expiré ou révoqué doit ramener l'utilisateur vers la connexion.
    if (err.status === 401 && typeof window !== "undefined") {
      const role = getRole();
      clearSession();
      window.location.assign(role === "ADMIN" ? "/admin/connexion" : "/medecin/connexion");
    }
    throw err;
  }
}

export function getMesPatientes() {
  return requestAuth("/medecin/patientes");
}

export function getCodesInvitation() {
  return requestAuth("/medecin/codes-invitation");
}

export function creerCodeInvitation() {
  return requestAuth("/medecin/codes-invitation", { method: "POST" });
}

export function getGrossessesPatiente(patienteId) {
  return requestAuth(`/medecin/patientes/${patienteId}/grossesses`);
}

export function getAntecedents(patienteId) {
  return requestAuth(`/medecin/patientes/${patienteId}/antecedents`);
}

export function saveAntecedents(patienteId, payload) {
  return requestAuth(`/medecin/patientes/${patienteId}/antecedents`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getMesuresPreventives(grossesseId) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/mesures-preventives`);
}

export function saveMesuresPreventives(grossesseId, payload) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/mesures-preventives`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getAccouchement(grossesseId) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/accouchement`);
}

export function saveAccouchement(grossesseId, payload) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/accouchement`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getParametresGrossesse(grossesseId) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/parametres`);
}

export function creerParametreGrossesse(grossesseId, payload) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/parametres`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function modifierParametreGrossesse(parametreId, payload) {
  return requestAuth(`/medecin/parametres/${parametreId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function getResultatsExamen(grossesseId) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/resultats`);
}

export function creerResultatExamen(grossesseId, payload) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/resultats`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function supprimerResultatExamen(resultatId) {
  return requestAuth(`/medecin/resultats/${resultatId}`, { method: "DELETE" });
}

export function getSuiviMaternite(grossesseId) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/suivi-maternite`);
}

export function saveSuiviMaternite(grossesseId, payload) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/suivi-maternite`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/* ---------- Alertes et rendez-vous (médecin) ---------- */

export function getMedecinAlertes(nonLues = false) {
  return requestAuth(`/medecin/alertes${nonLues ? "?nonLues=true" : ""}`);
}

export function marquerAlerteLue(alerteId) {
  return requestAuth(`/medecin/alertes/${alerteId}/lue`, { method: "PATCH" });
}

export function getRendezVousMedecin() {
  return requestAuth("/medecin/rendez-vous");
}

export function getMedecinStatistiques() {
  return requestAuth("/medecin/statistiques");
}

export function creerRendezVous(grossesseId, payload) {
  return requestAuth(`/medecin/grossesses/${grossesseId}/rendez-vous`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function mettreAJourStatutRendezVous(id, statut) {
  return requestAuth(`/medecin/rendez-vous/${id}/statut`, {
    method: "PATCH",
    body: JSON.stringify({ statut }),
  });
}

/* ---------- Administration ---------- */

export function getAdminStatistiques() {
  return requestAuth("/admin/statistiques");
}

export function getMedecinsEnAttente() {
  return requestAuth("/admin/medecins/en-attente");
}

export function validerMedecin(medecinId) {
  return requestAuth(`/admin/medecins/${medecinId}/valider`, { method: "PATCH" });
}

export function rejeterMedecin(medecinId) {
  return requestAuth(`/admin/medecins/${medecinId}/rejeter`, { method: "PATCH" });
}

export function getAdminUtilisateurs(role) {
  const query = role ? `?role=${encodeURIComponent(role)}` : "";
  return requestAuth(`/admin/utilisateurs${query}`);
}

export function toggleUtilisateurActif(utilisateurId) {
  return requestAuth(`/admin/utilisateurs/${utilisateurId}/toggle-active`, { method: "PATCH" });
}

export function supprimerUtilisateur(utilisateurId) {
  return requestAuth(`/admin/utilisateurs/${utilisateurId}`, { method: "DELETE" });
}

export function getAdminJournal(limit = 100) {
  return requestAuth(`/admin/journal?limit=${limit}`);
}

export function getAdminReferentiels() {
  return requestAuth("/admin/referentiels");
}

export function enregistrerReferentiel(cle, payload) {
  return requestAuth(`/admin/referentiels/${encodeURIComponent(cle)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getReglesExpert() {
  return requestAuth("/admin/regles-expert");
}

/* ---------- Documents du système expert (JSON, règles SI/ALORS) ---------- */

export function getDocumentsExpert() {
  return requestAuth("/admin/documents-expert");
}

export function creerDocumentExpert(payload) {
  return requestAuth("/admin/documents-expert", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function modifierDocumentExpert(id, payload) {
  return requestAuth(`/admin/documents-expert/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function basculerDocumentExpert(id) {
  return requestAuth(`/admin/documents-expert/${id}/toggle-active`, { method: "PATCH" });
}

export function supprimerDocumentExpert(id) {
  return requestAuth(`/admin/documents-expert/${id}`, { method: "DELETE" });
}

/* ---------- Base documentaire du chatbot (.md, RAG) ---------- */

export function getDocumentsChatbot() {
  return requestAuth("/admin/documents");
}

export function creerDocumentChatbot(payload) {
  return requestAuth("/admin/documents", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function modifierDocumentChatbot(id, payload) {
  return requestAuth(`/admin/documents/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function basculerDocumentChatbot(id) {
  return requestAuth(`/admin/documents/${encodeURIComponent(id)}/toggle-active`, {
    method: "PATCH",
  });
}

export function vectoriserDocumentChatbot(id) {
  return requestAuth(`/admin/documents/${encodeURIComponent(id)}/vectoriser`, {
    method: "POST",
  });
}

export function revectoriserDocumentsChatbot() {
  return requestAuth("/admin/documents/revectoriser", { method: "POST" });
}

export function supprimerDocumentChatbot(id) {
  return requestAuth(`/admin/documents/${encodeURIComponent(id)}`, { method: "DELETE" });
}