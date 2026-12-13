const NOMBRE = new Intl.NumberFormat("fr-FR");
const DATE_COURTE = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
const DATE_HEURE = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const HEURE = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function formaterNombre(valeur) {
  return NOMBRE.format(valeur ?? 0);
}

export function formaterDate(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? "—" : DATE_COURTE.format(date);
}

export function formaterDateHeure(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? "—" : DATE_HEURE.format(date);
}

export function formaterHeure(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? "—" : HEURE.format(date);
}

export function capitaliser(texte) {
  if (!texte) return "";
  const chaine = String(texte);
  return chaine.charAt(0).toUpperCase() + chaine.slice(1);
}

export function initiales(prenom, nom) {
  return `${prenom?.[0] ?? ""}${nom?.[0] ?? ""}`.toUpperCase() || "?";
}

export function formaterPourcentage(valeur, total) {
  if (!total) return "0 %";
  return `${Math.round((valeur / total) * 100)} %`;
}
