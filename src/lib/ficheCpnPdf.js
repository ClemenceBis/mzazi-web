const texte = (value, fallback = "-") => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

const date = (value) => value ? new Date(value).toLocaleDateString("fr-FR") : "-";
const coche = (value) => value ? "Oui" : "Non";
const option = (value) => ({
  NON_TESTE: "Non testé", NEGATIF: "Négatif", POSITIF: "Positif",
  EUTOCIQUE: "Eutocique", DYSTOCIQUE: "Dystocique", CESARIENNE: "Césarienne",
  VIVANT: "Vivant", MORT_NE: "Mort-né", DECES_AVANT_24H: "Décès avant 24 h",
  CEPHALIQUE: "Céphalique", SIEGE: "Siège", TRANSVERSE: "Transverse",
  ACCESSIBLE: "Accessible", NON_ACCESSIBLE: "Non accessible", NON_EVALUE: "Non évalué",
  CPN_NORMALE: "CPN normale", REFEREE: "Référée",
}[value] ?? value ?? "-");

const ligne = (label, value) => `<div class="ligne"><span>${label}</span><strong>${texte(value)}</strong></div>`;
const boolLine = (label, value) => ligne(label, coche(value));

export function imprimerFicheCpn({ patiente, grossesse, antecedents, prevention, accouchement, parametres }) {
  const popup = window.open("", "_blank");
  if (!popup) throw new Error("Autorisez les fenêtres contextuelles pour enregistrer la fiche en PDF.");

  const suiviRows = parametres.length
    ? parametres.map((p) => `<tr>
      <td>${date(p.dateMesure)}</td><td>${texte(p.moisSemainesAccomplis)}</td><td>${texte(p.poids)}</td>
      <td>${texte(p.tensionSystolique)}/${texte(p.tensionDiastolique)}</td><td>${texte(p.hauteurUterine)}</td>
      <td>${texte(p.bcf)}</td><td>${option(p.presentation)}</td><td>${option(p.albuminurie)}</td>
      <td>${option(p.decisionCentre)}</td><td>${texte(p.traitementObservation)}</td>
    </tr>`).join("")
    : `<tr><td colspan="10" class="vide">Aucune consultation prénatale enregistrée.</td></tr>`;

  const rendezVousRows = Array.from({ length: 7 }, () => "<tr><td></td><td></td><td></td></tr>").join("");

  popup.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Fiche CPN - ${texte(patiente.prenom)} ${texte(patiente.nom)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; } body { color:#171717; font-family: Arial, sans-serif; font-size:10.5px; line-height:1.38; margin:0; }
    .page { min-height:277mm; page-break-after:always; } .page:last-child { page-break-after:auto; }
    .entete { border:1.5px solid #111; padding:10px 12px; display:flex; justify-content:space-between; align-items:start; margin-bottom:10px; }
    h1 { font-size:20px; line-height:1.15; margin:4px 0; text-transform:uppercase; } h2 { font-size:13px; margin:0; text-transform:uppercase; }
    h3 { font-size:11px; margin:1px 0 7px; text-transform:uppercase; } p { margin:3px 0; }
    .numero { text-align:right; line-height:1.65; min-width:160px; } .section { border:1px solid #111; margin:10px 0; padding:9px; }
    .section-title { background:#f0f0f0; border-bottom:1px solid #111; margin:-9px -9px 9px; padding:5px 9px; font-size:11px; font-weight:bold; text-transform:uppercase; letter-spacing:.15px; }
    .grille { display:grid; grid-template-columns:repeat(2, 1fr); gap:3px 20px; } .grille.trois { grid-template-columns:repeat(3, 1fr); }
    .ligne { min-height:23px; border-bottom:1px dotted #777; display:flex; gap:5px; align-items:end; padding-bottom:2px; } .ligne span { white-space:nowrap; } .ligne strong { font-weight:normal; min-width:0; overflow-wrap:anywhere; }
    table { border-collapse:collapse; width:100%; font-size:8.5px; line-height:1.3; } th,td { border:1px solid #333; padding:5px 4px; text-align:left; vertical-align:top; } th { background:#eee; font-size:8px; text-transform:uppercase; } .vide { height:48px; color:#666; text-align:center; }
    .rendez-vous th, .rendez-vous td { font-size:10px; padding:7px; } .rendez-vous td { height:31px; } .rendez-vous th:nth-child(1) { width:18%; } .rendez-vous th:nth-child(2) { width:38%; }
    .cases { display:grid; grid-template-columns:repeat(2,1fr); gap:3px 14px; } .case::before { content:'□ '; font-size:11px; vertical-align:-1px; } .case.ok::before { content:'☑ '; }
    .footer { border-top:1px solid #444; font-size:8px; margin-top:10px; padding-top:4px; display:flex; justify-content:space-between; color:#444; }
    .note { min-height:52px; border:1px solid #777; padding:6px; white-space:pre-wrap; } @media print { .no-print { display:none; } }
    .action { margin:16px; font-size:14px; padding:10px 16px; }
  </style></head><body>
  <button class="no-print action" onclick="window.print()">Imprimer / Enregistrer en PDF</button>

  <main class="page"><div class="entete"><div><p>FORMATION SANITAIRE : ${texte(patiente.formationSanitaire, "........................................")}</p><p>ZONE / AIRE DE SANTÉ : ${texte(patiente.zoneSante, "........................................")}</p><h1>Consultation prénatale (CPN)</h1><p>Fiche individuelle de suivi de grossesse</p></div><div class="numero"><p>N° fiche : ${texte(grossesse.id?.slice(0, 8))}</p><p>Date d’édition : ${date(new Date())}</p></div></div>
  <section class="section"><div class="section-title">I. Identification de la patiente</div><div class="grille trois">
    ${ligne("Nom et prénom", `${patiente.nom ?? ""} ${patiente.prenom ?? ""}`)}${ligne("Date de naissance", date(patiente.dateNaissance))}${ligne("Téléphone", patiente.telephone)}
    ${ligne("Adresse", patiente.adresse)}${ligne("État civil", patiente.etatCivil)}${ligne("Occupation", patiente.occupation)}
    ${ligne("Partenaire", patiente.nomPartenaire)}${ligne("Groupe sanguin", patiente.groupeSanguin)}${ligne("Taille", patiente.taille ? `${patiente.taille} m` : "-")}
  </div></section>
  <section class="section"><div class="section-title">II. Grossesse actuelle</div><div class="grille trois">${ligne("DDR", date(grossesse.ddr))}${ligne("DPA", date(grossesse.dpa))}${ligne("Début du suivi", date(grossesse.dateDebutSuivi))}${ligne("Statut", texte(grossesse.statut).replace("_", " "))}${ligne("Motif / plaintes initiales", grossesse.motifConsultationInitiale)}</div></section>
  <section class="section"><div class="section-title">III. Antécédents et renseignements généraux</div><div class="grille"><div><h3>Antécédents médicaux</h3><div class="cases">
    <div class="case ${antecedents.tuberculose ? "ok" : ""}">Tuberculose</div><div class="case ${antecedents.hypertension ? "ok" : ""}">Hypertension</div><div class="case ${antecedents.pathologieCardiaque ? "ok" : ""}">Pathologie cardiaque</div><div class="case ${antecedents.diabete ? "ok" : ""}">Diabète</div><div class="case ${antecedents.hemoglobinopathie ? "ok" : ""}">Hémoglobinopathie</div><div class="case ${antecedents.mutilationGenitale ? "ok" : ""}">Mutilation génitale</div></div>${ligne("IST / VIH / SIDA", option(antecedents.istVihSida))}${ligne("Autres problèmes", antecedents.autresProblemes)}</div>
    <div><h3>Antécédents chirurgicaux et obstétricaux</h3><div class="cases"><div class="case ${antecedents.cesarienne ? "ok" : ""}">Césarienne</div><div class="case ${antecedents.cerclage ? "ok" : ""}">Cerclage</div><div class="case ${antecedents.fibromeUterin ? "ok" : ""}">Fibrome utérin</div><div class="case ${antecedents.fractureBassin ? "ok" : ""}">Fracture du bassin</div></div>${ligne("Gestité / parité", `${texte(antecedents.gestite)} / ${texte(antecedents.parite)}`)}${ligne("Enfants vivants / avortements", `${texte(antecedents.enfantsVivants)} / ${texte(antecedents.nombreAvortements)}`)}${ligne("Dernier accouchement", date(antecedents.dateDernierAccouchement))}${ligne("Complications post-partum", antecedents.complicationsPostPartum)}</div>
  </div></section><div class="footer"><span>Fiche CPN - dossier médical confidentiel</span><span>Page 1 / 4</span></div></main>

  <main class="page"><div class="entete"><div><h2>Consultation prénatale - Suivi</h2><p>${texte(patiente.nom)} ${texte(patiente.prenom)} - DPA : ${date(grossesse.dpa)}</p></div><div class="numero">N° fiche : ${texte(grossesse.id?.slice(0, 8))}</div></div>
  <section class="section"><div class="section-title">IV. Tableau de suivi des consultations</div><table><thead><tr><th>Date</th><th>Mois / SA</th><th>Poids kg</th><th>TA mmHg</th><th>HU cm</th><th>BCF</th><th>Présentation</th><th>Albuminurie</th><th>Décision</th><th>Traitement / observations</th></tr></thead><tbody>${suiviRows}</tbody></table></section>
  <section class="section"><div class="section-title">V. Mesures préventives</div><div class="grille trois">${ligne("VAT 1", date(prevention.vat1Date))}${ligne("VAT 2", date(prevention.vat2Date))}${ligne("VAT 3", date(prevention.vat3Date))}${ligne("VAT 4", date(prevention.vat4Date))}${ligne("VAT 5", date(prevention.vat5Date))}${ligne("SP 1", date(prevention.sp1Date))}${ligne("SP 2", date(prevention.sp2Date))}${ligne("SP 3", date(prevention.sp3Date))}${ligne("SP 3 si PVV", date(prevention.sp3PourVihDate))}${ligne("Vermifuge", date(prevention.vermifugeDate))}${boolLine("Dort sous MII", prevention.dortSousMoustiquaire)}${boolLine("CDV fait", prevention.cdvFait)}${ligne("Supplémentation fer", prevention.supplementationFer)}</div></section>
  <section class="section"><div class="section-title">VI. Notes cliniques complémentaires</div><div class="note">${texte(parametres.map((p) => p.notes).filter(Boolean).join("\n"), "Aucune note complémentaire.")}</div></section><div class="footer"><span>Fiche CPN - dossier médical confidentiel</span><span>Page 2 / 4</span></div></main>

  <main class="page"><div class="entete"><div><h2>Évolution de la grossesse et accouchement</h2><p>${texte(patiente.nom)} ${texte(patiente.prenom)}</p></div><div class="numero">N° fiche : ${texte(grossesse.id?.slice(0, 8))}</div></div>
  <section class="section"><div class="section-title">VII. Accouchement</div><div class="grille trois">${ligne("Date", date(accouchement.dateAccouchement))}${ligne("Lieu", accouchement.lieu)}${ligne("Mode", option(accouchement.modeAccouchement))}${ligne("Poids de l’enfant", accouchement.poidsEnfantKg ? `${accouchement.poidsEnfantKg} kg` : "-")}${ligne("Sexe", accouchement.sexeEnfant)}${ligne("APGAR", accouchement.apgar)}${ligne("Statut du nouveau-né", option(accouchement.statutNouveauNe))}${boolLine("Polio 1", accouchement.polio1)}${boolLine("BCG", accouchement.bcg)}${boolLine("Réanimation du nouveau-né", accouchement.reanimationNouveauNe)}${boolLine("Allaitement exclusif dans l’heure", accouchement.allaitementExclusifDansHeure)}${ligne("Névirapine / cotrimoxazole PVV", accouchement.nevirapineCotrimoxazolePVV)}</div></section>
  <section class="section"><div class="section-title">VIII. Suivi post-partum</div><div class="grille"><div>${ligne("Complication d’accouchement", accouchement.complicationAccouchement)}${ligne("Complication post-partum", accouchement.complicationPostPartum)}${ligne("Rendez-vous CPON", date(accouchement.rdvCpon))}</div><div>${ligne("Planification familiale", accouchement.planificationFamiliale)}${boolLine("Fer et vitamine A à la mère", accouchement.ferEtVitamineAMere)}</div></div></section>
  <section class="section"><div class="section-title">IX. Signatures</div><div class="grille"><div class="note">Médecin / prestataire :<br><br><br>Signature et cachet</div><div class="note">Patiente / accompagnant(e) :<br><br><br>Signature / empreinte</div></div></section><div class="footer"><span>Fiche CPN - dossier médical confidentiel</span><span>Page 3 / 4</span></div></main>
  <main class="page"><div class="entete"><div><h2>Rendez-vous et consultations pr&eacute;natales &agrave; venir</h2><p>${texte(patiente.nom)} ${texte(patiente.prenom)} - DPA : ${date(grossesse.dpa)}</p></div><div class="numero">N&deg; fiche : ${texte(grossesse.id?.slice(0, 8))}</div></div>
  <section class="section"><div class="section-title">Rendez-vous de consultation pr&eacute;natale &agrave; venir</div><p style="margin:0 0 10px">&Agrave; compl&eacute;ter lors de chaque rendez-vous : date, autres probl&egrave;mes d&eacute;tect&eacute;s (IST, TBC, VIH/SIDA...) et traitement ou observations.</p><table class="rendez-vous"><thead><tr><th>Date</th><th>Autres probl&egrave;mes<br>(IST, TBC, VIH/SIDA...)</th><th>Traitement et observations</th></tr></thead><tbody>${rendezVousRows}</tbody></table></section>
  <section class="section"><div class="section-title">Observations et r&eacute;f&eacute;rence</div><div class="note"></div></section><div class="footer"><span>Fiche CPN - dossier m&eacute;dical confidentiel</span><span>Page 4 / 4</span></div></main>
  <script>window.onload = () => window.print();</script></body></html>`);
  popup.document.close();
}
