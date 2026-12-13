const TOKEN_KEY = "mzazi_token";
const ROLE_KEY = "mzazi_role";
const PROFIL_KEY = "mzazi_profil";

export function saveSession(token, role, profil) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
  localStorage.setItem(PROFIL_KEY, JSON.stringify(profil ?? null));
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRole() {
  return localStorage.getItem(ROLE_KEY);
}

export function getProfil() {
  const raw = localStorage.getItem(PROFIL_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(PROFIL_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken());
}
