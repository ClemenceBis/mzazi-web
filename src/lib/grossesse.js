// Calcule le nombre de semaines d'aménorrhée (SA) à partir de la date des dernières règles
export function calculerSemainesGrossesse(ddr) {
  if (!ddr) return null;
  const diffMs = Date.now() - new Date(ddr).getTime();
  const diffJours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.floor(diffJours / 7);
}

export function calculerTrimestre(semaines) {
  if (semaines == null) return null;
  if (semaines < 14) return "1er trimestre";
  if (semaines < 28) return "2ème trimestre";
  return "3ème trimestre";
}

// Calcule le nombre de semaines d'aménorrhée à une date donnée (ex: la date d'une consultation),
// contrairement à calculerSemainesGrossesse() qui calcule toujours par rapport à aujourd'hui.
export function calculerSemainesAMoment(ddr, date) {
  if (!ddr || !date) return null;
  const diffMs = new Date(date).getTime() - new Date(ddr).getTime();
  const diffJours = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.floor(diffJours / 7);
}

// Clé de trimestre courte (T1/T2/T3), utile pour grouper/filtrer
export function trimestreDeSemaines(semaines) {
  if (semaines == null) return null;
  if (semaines < 14) return "T1";
  if (semaines < 28) return "T2";
  return "T3";
}

export const TRIMESTRES = [
  { cle: "T1", titre: "1er trimestre", sousTitre: "< 14 SA · 1er contact" },
  { cle: "T2", titre: "2ème trimestre", sousTitre: "14 à 27 SA · Contacts 2 à 4" },
  { cle: "T3", titre: "3ème trimestre", sousTitre: "28 SA et plus · Contacts 5 à 8" },
];

// Regroupe une liste de paramètres (consultations) par trimestre,
// en calculant la SA de chacun au moment précis où il a été saisi.
export function grouperParTrimestre(parametres, ddr) {
  const groupes = { T1: [], T2: [], T3: [] };
  for (const parametre of parametres) {
    const semaines = calculerSemainesAMoment(ddr, parametre.dateMesure);
    const cle = trimestreDeSemaines(semaines);
    if (cle) groupes[cle].push({ ...parametre, semaines });
  }
  for (const cle of Object.keys(groupes)) {
    groupes[cle].sort((a, b) => new Date(a.dateMesure) - new Date(b.dateMesure));
  }
  return groupes;
}