// Convertit une date en valeur acceptée par <input type="datetime-local">,
// en conservant l'heure locale du navigateur (UTC n'est pas affiché dans le champ).
export function versDatetimeLocal(date) {
  const valeur = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(valeur.getTime())) return "";
  const deuxChiffres = (nombre) => String(nombre).padStart(2, "0");
  return `${valeur.getFullYear()}-${deuxChiffres(valeur.getMonth() + 1)}-${deuxChiffres(valeur.getDate())}T${deuxChiffres(valeur.getHours())}:${deuxChiffres(valeur.getMinutes())}`;
}

// Convertit une date en valeur acceptée par <input type="date">, en heure locale.
export function versDateInput(date) {
  const valeur = date instanceof Date ? date : new Date(date);
  if (!valeur || Number.isNaN(valeur.getTime())) return "";
  const deuxChiffres = (nombre) => String(nombre).padStart(2, "0");
  return `${valeur.getFullYear()}-${deuxChiffres(valeur.getMonth() + 1)}-${deuxChiffres(valeur.getDate())}`;
}

// Valeur minimale d'un champ de planification : dans quelques minutes, jamais dans le passé.
export function datetimeLocalMinimum(minutes = 10) {
  return versDatetimeLocal(new Date(Date.now() + minutes * 60_000));
}

// Vérifie côté client qu'une saisie datetime-local est valide et future.
export function estDatetimeFutur(valeur, toleranceMs = 60_000) {
  if (!valeur) return false;
  const date = new Date(valeur);
  return !Number.isNaN(date.getTime()) && date.getTime() >= Date.now() - toleranceMs;
}
