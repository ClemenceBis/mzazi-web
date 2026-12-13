export const LABELS_PRESENTATION = {
  CEPHALIQUE: "Céphalique",
  SIEGE: "Siège",
  TRANSVERSE: "Transverse",
};

export const LABELS_RESULTAT_TEST = {
  NEGATIF: "Négatif",
  POSITIF: "Positif",
  NON_TESTE: "Non testé",
};

export const LABELS_ACCESSIBILITE = {
  ACCESSIBLE: "Accessible",
  NON_ACCESSIBLE: "Non accessible",
  NON_EVALUE: "Non évalué",
};

export const LABELS_DECISION_CENTRE = {
  CPN_NORMALE: "CPN normale",
  REFEREE: "Référée",
};

export const LABELS_NIVEAU_ALERTE = {
  ROUGE: "Alerte critique",
  ORANGE: "À surveiller",
  VERT: "Stable",
  NON_EVALUE: "Non évalué",
};

export function libelle(map, valeur) {
  if (!valeur) return "Non renseigné";
  return map[valeur] ?? valeur;
}

export function ouiNon(valeur) {
  return valeur ? "Oui" : "Non";
}