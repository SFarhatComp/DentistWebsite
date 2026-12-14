/* --------------------------------------------------------------------------
 * Questionnaire médicodentaire De Facto : la structure du formulaire en ligne.
 *
 * Calqué sur le questionnaire papier du Studio, adapté du questionnaire
 * médicodentaire de l'ACDQ (en collaboration avec l'ODQ, version 2023-12).
 * Les clés (k) sont celles qu'Ethos lit pour bâtir le PDF envoyé au Studio :
 * ne pas les renommer sans changer aussi server/questionnaire-pdf.js.
 * ----------------------------------------------------------------------- */

export type Libelle = { fr: string; en: string }
export type Option = { v: string } & Libelle

/** Ligne Oui / Non. `sous` : ligne en retrait. `titre` : ligne-titre sans case. */
export type LigneON = Libelle & {
  k: string
  sous?: boolean
  titre?: boolean
  /** Choix supplémentaires affichés sur la ligne (cases à cocher). */
  extras?: (Option & { k: string })[]
  /** Champ texte « Précisez » rattaché à la ligne. */
  precis?: string
  /** Choix unique rattaché à la ligne (ex. pression haute ou basse). */
  choix?: { k: string; options: Option[] }
}

export const OUI_NON: Option[] = [
  { v: "oui", fr: "Oui", en: "Yes" },
  { v: "non", fr: "Non", en: "No" },
]

export const GENRES: Option[] = [
  { v: "F", fr: "F", en: "F" },
  { v: "M", fr: "M", en: "M" },
  { v: "X", fr: "X", en: "X" },
]

export const CRAINTE: Option[] = [
  { v: "pas", fr: "Pas du tout", en: "Not at all" },
  { v: "peu", fr: "Un peu", en: "A little" },
  { v: "beaucoup", fr: "Beaucoup", en: "A lot" },
]

export const DERNIERE: Option[] = [
  { v: "0-6", fr: "0 – 6 mois", en: "0 – 6 months" },
  { v: "6-12", fr: "6 – 12 mois", en: "6 – 12 months" },
  { v: "12+", fr: "+ de 12 mois", en: "Over 12 months" },
]

export const LIENS_SIGNATAIRE: Option[] = [
  { v: "patient", fr: "Le patient lui-même", en: "The patient" },
  { v: "parent", fr: "Parent (titulaire de l'autorité parentale)", en: "Parent (holder of parental authority)" },
  { v: "tuteur", fr: "Tuteur", en: "Guardian" },
]

/** Antécédents médicaux, questions 1 à 10. */
export const ANTECEDENTS: LigneON[] = [
  { k: "prive", fr: "Souhaitez-vous discuter en privé avec votre dentiste?", en: "Would you like to speak privately with your dentist?" },
  { k: "medecin", fr: "Êtes-vous suivi par un médecin?", en: "Are you being followed by a doctor?" },
  { k: "opere", fr: "Avez-vous déjà été opéré ou hospitalisé?", en: "Have you ever had surgery or been hospitalized?" },
  { k: "protheses_art", fr: "Avez-vous des prothèses articulaires (hanche, genou, etc.)?", en: "Do you have joint replacements (hip, knee, etc.)?" },
  { k: "poids", fr: "Avez-vous pris ou perdu beaucoup de poids dernièrement?", en: "Have you recently gained or lost a lot of weight?" },
  { k: "enceinte", fr: "Êtes-vous enceinte?", en: "Are you pregnant?" },
  { k: "allaite", fr: "Allaitez-vous?", en: "Are you breastfeeding?" },
  { k: "naturels", fr: "Prenez-vous des produits naturels ou homéopathiques?", en: "Do you take natural or homeopathic products?" },
  { k: "medicaments", fr: "Prenez-vous des médicaments?", en: "Do you take medication?" },
  {
    k: "anov_horm",
    fr: "Prenez-vous des anovulants ou hormones?",
    en: "Do you take birth control pills or hormones?",
    extras: [
      { k: "anovulants", v: "anovulants", fr: "anovulants", en: "birth control pills" },
      { k: "hormones", v: "hormones", fr: "hormones", en: "hormones" },
    ],
  },
]

/** Conditions actuelles ou passées, en deux colonnes comme sur le papier. */
export const CONDITIONS_GAUCHE: LigneON[] = [
  { k: "sang", fr: "Problèmes sanguins (hémophilie, anémie, saignements prolongés)", en: "Blood problems (hemophilia, anemia, prolonged bleeding)" },
  { k: "coeur_titre", titre: true, fr: "Conditions cardiaques", en: "Heart conditions" },
  { k: "infarctus", sous: true, fr: "Infarctus, angine, chirurgie, etc.", en: "Heart attack, angina, surgery, etc." },
  { k: "endocardite", sous: true, fr: "Infection du cœur (endocardite)", en: "Heart infection (endocarditis)" },
  { k: "valve", sous: true, fr: "Chirurgie pour poser ou réparer valve/valvule", en: "Surgery to place or repair a heart valve" },
  {
    k: "pression",
    fr: "Tension artérielle (pression)",
    en: "Blood pressure",
    choix: { k: "pression_type", options: [{ v: "haute", fr: "haute", en: "high" }, { v: "basse", fr: "basse", en: "low" }] },
  },
  { k: "etourdissements", fr: "Étourdissements, évanouissements", en: "Dizziness, fainting" },
  { k: "maux_tete", fr: "Maux de tête fréquents", en: "Frequent headaches" },
  { k: "atm", fr: "Douleur à l'articulation de la mâchoire", en: "Jaw joint pain" },
  { k: "foie", fr: "Problèmes de foie (hépatite A, B, C, cirrhose, etc.)", en: "Liver problems (hepatitis A, B, C, cirrhosis, etc.)" },
  { k: "digestif", fr: "Troubles ou maladies du système digestif", en: "Digestive system disorders or diseases", precis: "digestif_precis" },
  {
    k: "estomac",
    fr: "Troubles d'estomac",
    en: "Stomach problems",
    extras: [
      { k: "estomac_ulcere", v: "ulcere", fr: "ulcère", en: "ulcer" },
      { k: "estomac_reflux", v: "reflux", fr: "reflux", en: "reflux" },
    ],
  },
  { k: "rein", fr: "Troubles du rein", en: "Kidney problems" },
  { k: "diabete", fr: "Diabète", en: "Diabetes" },
  { k: "thyroide", fr: "Troubles thyroïdiens", en: "Thyroid problems" },
  { k: "cancer", fr: "Cancer (tumeur)", en: "Cancer (tumour)", precis: "cancer_precis" },
  { k: "radiotherapie", sous: true, fr: "Radiothérapie", en: "Radiation therapy" },
  { k: "chimiotherapie", sous: true, fr: "Chimiothérapie", en: "Chemotherapy" },
  { k: "secheresse", fr: "Souffrez-vous de sécheresse de la bouche?", en: "Do you suffer from dry mouth?" },
  { k: "itss", fr: "Infections transmissibles sexuellement et par le sang (ITSS)", en: "Sexually transmitted and blood-borne infections (STBBI)", precis: "itss_precis" },
]

export const CONDITIONS_DROITE: LigneON[] = [
  { k: "peau", fr: "Maladies de peau", en: "Skin diseases" },
  { k: "yeux", fr: "Problèmes oculaires (yeux)", en: "Eye problems" },
  { k: "oreilles", fr: "Maux d'oreilles", en: "Earaches" },
  { k: "arthrite", fr: "Arthrite", en: "Arthritis" },
  { k: "osteoporose", fr: "Ostéoporose", en: "Osteoporosis" },
  { k: "osteo_comprimes", sous: true, fr: "Prévention/traitement (p. ex. : comprimés)", en: "Prevention/treatment (e.g. pills)" },
  { k: "osteo_injection", sous: true, fr: "Injection annuelle ou mensuelle", en: "Yearly or monthly injection" },
  { k: "douleur_chronique", fr: "Douleur chronique", en: "Chronic pain" },
  { k: "epilepsie", fr: "Épilepsie", en: "Epilepsy" },
  { k: "nerveux", fr: "Troubles ou maladies du système nerveux", en: "Nervous system disorders or diseases" },
  { k: "psy", fr: "Troubles ou maladies psychiatriques", en: "Psychiatric disorders or illnesses" },
  { k: "rhumes", fr: "Rhumes fréquents ou sinusite", en: "Frequent colds or sinusitis" },
  { k: "tuberculose", fr: "Tuberculose ou problèmes pulmonaires", en: "Tuberculosis or lung problems" },
  { k: "asthme", fr: "Asthme", en: "Asthma" },
  { k: "allergies_saison", fr: "Rhume des foins/allergies saisonnières", en: "Hay fever/seasonal allergies" },
  { k: "allergie", fr: "Allergie ou manifestation à ces produits :", en: "Allergy or reaction to these products:" },
  { k: "all_latex", sous: true, fr: "Latex", en: "Latex" },
  { k: "all_penicilline", sous: true, fr: "Pénicilline", en: "Penicillin" },
  { k: "all_antibiotiques", sous: true, fr: "Autres antibiotiques", en: "Other antibiotics" },
  { k: "all_codeine", sous: true, fr: "Codéine", en: "Codeine" },
  { k: "all_aspirine", sous: true, fr: "Aspirine", en: "Aspirin" },
  { k: "all_sulfamides", sous: true, fr: "Sulfamidés", en: "Sulfa drugs" },
  { k: "all_anesthesiques", sous: true, fr: "Anesthésiques", en: "Anesthetics" },
  { k: "all_aliments", sous: true, fr: "Aliments", en: "Foods" },
  { k: "all_iode", sous: true, fr: "Produits contenant de l'iode", en: "Products containing iodine" },
  { k: "all_autres", sous: true, fr: "Autres", en: "Others", precis: "all_autres_precis" },
]

export const ASPECTS: LigneON[] = [
  { k: "ronfle", fr: "Vous a-t-on déjà dit que vous ronfliez ou que vous sembliez arrêter de respirer pendant votre sommeil?", en: "Have you been told that you snore or seem to stop breathing during your sleep?" },
  { k: "fatigue", fr: "Vous réveillez-vous fatigué le matin et/ou ressentez-vous de la fatigue durant la journée?", en: "Do you wake up tired and/or feel tired during the day?" },
  { k: "apnee", fr: "Souffrez-vous d'apnée du sommeil?", en: "Do you suffer from sleep apnea?" },
  { k: "fume", fr: "Fumez-vous?", en: "Do you smoke?" },
  { k: "alcool", fr: "Consommez-vous de l'alcool?", en: "Do you drink alcohol?" },
  { k: "cannabis", fr: "Consommez-vous du cannabis?", en: "Do you use cannabis?" },
  { k: "drogues", fr: "Consommez-vous d'autres drogues?", en: "Do you use other drugs?" },
  { k: "methadone", fr: "Prenez-vous de la méthadone?", en: "Do you take methadone?" },
]

export const FREQ_ALCOOL: Option[] = [
  { v: "jour", fr: "/jour", en: "/day" },
  { v: "sem", fr: "/sem.", en: "/week" },
  { v: "mois", fr: "/mois", en: "/month" },
]

/** Toutes les lignes Oui / Non qui demandent une réponse (les lignes-titres en sont exclues). */
export const LIGNES_ON: LigneON[] = [...ANTECEDENTS, ...CONDITIONS_GAUCHE, ...CONDITIONS_DROITE, ...ASPECTS].filter((l) => !l.titre)
