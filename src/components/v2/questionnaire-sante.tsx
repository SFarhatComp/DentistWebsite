"use client"

import { useState } from "react"
import Link from "next/link"
import type { Locale } from "@/types"

/* --------------------------------------------------------------------------
 * Questionnaire de santé avant la visite.
 *
 * Les réponses partent du navigateur directement vers Ethos, sur le serveur du
 * Studio (NAS, à la clinique). Elles ne passent ni par Netlify ni par courriel,
 * et rien n'est gardé dans le navigateur.
 * ----------------------------------------------------------------------- */

const ETHOS = "https://centre.studiodefacto.ca/hooks/questionnaire"

type Choix = { v: string; fr: string; en: string }

const CONDITIONS: Choix[] = [
  { v: "coeur", fr: "Problème cardiaque (angine, infarctus, souffle, valve artificielle, stimulateur)", en: "Heart condition (angina, heart attack, murmur, artificial valve, pacemaker)" },
  { v: "pression", fr: "Haute pression", en: "High blood pressure" },
  { v: "diabete", fr: "Diabète", en: "Diabetes" },
  { v: "respiration", fr: "Asthme ou problème respiratoire", en: "Asthma or breathing problem" },
  { v: "saignement", fr: "Trouble de saignement ou médicament anticoagulant", en: "Bleeding disorder or blood thinner" },
  { v: "avc", fr: "AVC", en: "Stroke" },
  { v: "epilepsie", fr: "Épilepsie ou convulsions", en: "Epilepsy or seizures" },
  { v: "articulation", fr: "Prothèse articulaire (hanche, genou…)", en: "Joint replacement (hip, knee…)" },
  { v: "os", fr: "Ostéoporose ou médicament pour les os (comprimés ou injections)", en: "Osteoporosis or bone medication (pills or injections)" },
  { v: "cancer", fr: "Cancer, chimiothérapie ou radiothérapie (tête et cou)", en: "Cancer, chemotherapy or radiation (head and neck)" },
  { v: "infection", fr: "Hépatite, VIH ou autre maladie infectieuse", en: "Hepatitis, HIV or other infectious disease" },
  { v: "thyroide", fr: "Problème de thyroïde", en: "Thyroid problem" },
  { v: "rein-foie", fr: "Problème aux reins ou au foie", en: "Kidney or liver problem" },
  { v: "reflux", fr: "Reflux gastrique", en: "Acid reflux" },
  { v: "mentale", fr: "Trouble de santé mentale", en: "Mental health condition" },
  { v: "apnee", fr: "Apnée du sommeil ou ronflement", en: "Sleep apnea or snoring" },
]

const ALLERGIES: Choix[] = [
  { v: "penicilline", fr: "Pénicilline ou autre antibiotique", en: "Penicillin or other antibiotic" },
  { v: "anesthesie", fr: "Anesthésie locale (« gel », « piqûre »)", en: "Local anesthetic" },
  { v: "ains", fr: "Aspirine, ibuprofène (Advil, Motrin)", en: "Aspirin, ibuprofen (Advil, Motrin)" },
  { v: "latex", fr: "Latex", en: "Latex" },
  { v: "metaux", fr: "Métaux (nickel…)", en: "Metals (nickel…)" },
]

const T = {
  fr: {
    identite: "Vous",
    nom: "Nom complet du patient",
    naissance: "Date de naissance",
    tel: "Téléphone",
    courriel: "Courriel",
    joindre: "Laissez un téléphone à 10 chiffres ou un courriel.",
    sante: "Votre santé",
    medecin: "Êtes-vous suivi présentement par un médecin pour un problème de santé ?",
    medecinDetail: "Si oui, pour quoi ?",
    conditions: "Avez-vous, ou avez-vous eu, l'un de ces problèmes ?",
    autresConditions: "Autre problème de santé, chirurgie ou hospitalisation dans les 5 dernières années",
    medicaments: "Médicaments, vitamines et produits naturels pris régulièrement (nom et dose si possible)",
    allergies: "Allergies",
    autresAllergies: "Autres allergies ou réactions",
    grossesse: "Grossesse ou allaitement",
    grossesseChoix: ["Ne s'applique pas", "Non", "Enceinte", "Allaitement"],
    tabac: "Tabac ou vapotage",
    tabacChoix: ["Jamais", "Ancien fumeur", "Oui, cigarette", "Oui, vapoteuse", "Autre"],
    dents: "Vos dents",
    raison: "Raison principale de votre visite",
    douleur: "Avez-vous de la douleur présentement ?",
    douleurChoix: ["Non", "Un peu", "Beaucoup"],
    derniere: "Dernière visite chez le dentiste",
    derniereChoix: ["Moins d'un an", "1 à 3 ans", "Plus de 3 ans", "Je ne sais pas"],
    aise: "À quel point êtes-vous à l'aise chez le dentiste ?",
    aiseChoix: ["Très à l'aise", "Un peu nerveux", "Très anxieux"],
    experience: "Mauvaise expérience avec l'anesthésie ou un traitement dentaire ? Précisez",
    oui: "Oui",
    non: "Non",
    consentTitre: "Confidentialité",
    consent1: "Je confirme que ces renseignements sont exacts et complets, à ma connaissance.",
    consent2:
      "J'accepte que le Studio Dentaire De Facto recueille ces renseignements de santé pour préparer et donner mes soins. Ils sont envoyés directement au système du Studio, gardé sur son serveur à la clinique, sans copie par courriel. Ils sont revus avec moi à la visite.",
    politique: "Politique de confidentialité",
    envoyer: "Envoyer le questionnaire",
    envoi: "Envoi…",
    merciTitre: "Merci, c'est reçu.",
    merciTexte: "Le dentiste lira vos réponses avant votre visite et les revoit avec vous sur place.",
    erreur: "L'envoi n'a pas fonctionné. Réessayez, ou appelez-nous au 514 863-7805.",
  },
  en: {
    identite: "About you",
    nom: "Patient's full name",
    naissance: "Date of birth",
    tel: "Phone",
    courriel: "Email",
    joindre: "Leave a 10-digit phone number or an email.",
    sante: "Your health",
    medecin: "Are you currently seeing a doctor for a health problem?",
    medecinDetail: "If so, what for?",
    conditions: "Do you have, or have you had, any of these?",
    autresConditions: "Other health problem, surgery or hospital stay in the last 5 years",
    medicaments: "Medications, vitamins and natural products taken regularly (name and dose if possible)",
    allergies: "Allergies",
    autresAllergies: "Other allergies or reactions",
    grossesse: "Pregnancy or breastfeeding",
    grossesseChoix: ["Does not apply", "No", "Pregnant", "Breastfeeding"],
    tabac: "Tobacco or vaping",
    tabacChoix: ["Never", "Former smoker", "Yes, cigarettes", "Yes, vaping", "Other"],
    dents: "Your teeth",
    raison: "Main reason for your visit",
    douleur: "Are you in pain right now?",
    douleurChoix: ["No", "A little", "A lot"],
    derniere: "Last visit to a dentist",
    derniereChoix: ["Less than a year", "1 to 3 years", "More than 3 years", "I don't know"],
    aise: "How comfortable are you at the dentist?",
    aiseChoix: ["Very comfortable", "A little nervous", "Very anxious"],
    experience: "Bad experience with anaesthesia or dental treatment? Please explain",
    oui: "Yes",
    non: "No",
    consentTitre: "Privacy",
    consent1: "I confirm this information is accurate and complete to the best of my knowledge.",
    consent2:
      "I agree that Studio Dentaire De Facto collects this health information to prepare and provide my care. It is sent directly to the Studio's system, kept on its server at the clinic, with no email copy. It is reviewed with me at the visit.",
    politique: "Privacy policy",
    envoyer: "Send the questionnaire",
    envoi: "Sending…",
    merciTitre: "Thank you, we have it.",
    merciTexte: "The dentist will read your answers before your visit and go over them with you.",
    erreur: "Sending failed. Please try again, or call us at 514 863-7805.",
  },
} as const

export function QuestionnaireSante({ lang }: { lang: Locale }) {
  const en = lang === "en"
  const t = T[en ? "en" : "fr"]
  const [etat, setEtat] = useState<"saisie" | "envoi" | "fini" | "erreur">("saisie")
  const [message, setMessage] = useState("")

  const champ =
    "mt-1.5 w-full rounded-sm border border-foreground/25 bg-white px-3.5 py-3 text-[17px] transition-colors focus:border-primary focus:outline-none"
  const etiquette = "block text-foreground"
  const titre = "m-0 mt-10 border-t border-foreground/20 pt-6 font-display text-[26px] font-semibold"

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const g = (k: string) => String(f.get(k) || "").trim()
    const tel = g("tel")
    const courriel = g("courriel")
    const chiffres = tel.replace(/\D/g, "")
    const telOk = chiffres.length === 10 || (chiffres.length === 11 && chiffres.startsWith("1"))
    const courrielOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel)
    if (!telOk && !courrielOk) {
      setMessage(t.joindre)
      setEtat("erreur")
      return
    }
    const lib = (l: Choix[], v: string) => (l.find((c) => c.v === v) || { fr: v, en: v }).fr
    /* Les questions sont toujours rangées en français dans Ethos, pour l'équipe. */
    const R = T.fr
    const reponses: [string, string][] = []
    const ajoute = (q: string, r: string) => {
      if (r) reponses.push([q, r])
    }
    ajoute(R.medecin, g("medecin"))
    ajoute(R.medecinDetail, g("medecinDetail"))
    ajoute(R.conditions, f.getAll("conditions").map((v) => lib(CONDITIONS, String(v))).join(" ; ") || "Aucun coché")
    ajoute(R.autresConditions, g("autresConditions"))
    ajoute(R.medicaments, g("medicaments") || "Aucun indiqué")
    ajoute(R.allergies, f.getAll("allergies").map((v) => lib(ALLERGIES, String(v))).join(" ; ") || "Aucune cochée")
    ajoute(R.autresAllergies, g("autresAllergies"))
    ajoute(R.grossesse, g("grossesse"))
    ajoute(R.tabac, g("tabac"))
    ajoute(R.raison, g("raison"))
    ajoute(R.douleur, g("douleur"))
    ajoute(R.derniere, g("derniere"))
    ajoute(R.aise, g("aise"))
    ajoute(R.experience, g("experience"))
    setEtat("envoi")
    setMessage("")
    try {
      const r = await fetch(ETHOS, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          nom: g("nom"),
          naissance: g("naissance"),
          tel: telOk ? tel : "",
          courriel: courrielOk ? courriel : "",
          langue: en ? "en" : "fr",
          consentement: f.get("consent1") === "on" && f.get("consent2") === "on",
          site_web: g("site_web"),
          reponses,
        }),
      })
      if (!r.ok) {
        const j = await r.json().catch(() => null)
        throw new Error((j && j.erreur) || "")
      }
      setEtat("fini")
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err) {
      setMessage(err instanceof Error && err.message ? err.message : t.erreur)
      setEtat("erreur")
    }
  }

  if (etat === "fini") {
    return (
      <div className="rounded-md border border-foreground/15 bg-white p-8">
        <p className="m-0 font-display text-[32px] font-semibold">{t.merciTitre}</p>
        <p className="mt-3 text-[18px] leading-relaxed text-foreground/80">{t.merciTexte}</p>
      </div>
    )
  }

  /* Choix : la valeur envoyée est toujours le libellé français (lu par l'équipe). */
  const options = (l: readonly string[], fr: readonly string[]) => l.map((x, i) => <option key={x} value={fr[i]}>{x}</option>)

  return (
    <form onSubmit={envoyer} className="text-[17px]" autoComplete="on">
      <p className="hidden">
        <label>
          Ne pas remplir <input name="site_web" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <h2 className={titre} style={{ borderTop: 0, marginTop: 0, paddingTop: 0 }}>{t.identite}</h2>
      <div className="mt-5 flex flex-wrap gap-5">
        <label className="flex-[1_1_100%]">
          <span className={etiquette}>{t.nom}</span>
          <input name="nom" required autoComplete="name" maxLength={80} className={champ} />
        </label>
        <label className="flex-[1_1_200px]">
          <span className={etiquette}>{t.naissance}</span>
          <input name="naissance" type="date" required autoComplete="bday" className={champ} />
        </label>
        <label className="flex-[1_1_200px]">
          <span className={etiquette}>{t.tel}</span>
          <input name="tel" type="tel" autoComplete="tel" className={champ} />
        </label>
        <label className="flex-[1_1_200px]">
          <span className={etiquette}>{t.courriel}</span>
          <input name="courriel" type="email" autoComplete="email" className={champ} />
        </label>
      </div>

      <h2 className={titre}>{t.sante}</h2>
      <fieldset className="mt-5 border-0 p-0">
        <legend className="mb-2">{t.medecin}</legend>
        <label className="mr-6 inline-flex items-center gap-2"><input type="radio" name="medecin" value="Oui" required className="h-5 w-5" /> {t.oui}</label>
        <label className="inline-flex items-center gap-2"><input type="radio" name="medecin" value="Non" className="h-5 w-5" /> {t.non}</label>
      </fieldset>
      <label className="mt-5 block">
        <span className={etiquette}>{t.medecinDetail}</span>
        <input name="medecinDetail" maxLength={400} className={champ} />
      </label>
      <fieldset className="mt-6 border-0 p-0">
        <legend className="mb-3">{t.conditions}</legend>
        <div className="grid gap-x-8 gap-y-2.5 md:grid-cols-2">
          {CONDITIONS.map((c) => (
            <label key={c.v} className="flex items-start gap-2.5 leading-snug">
              <input type="checkbox" name="conditions" value={c.v} className="mt-0.5 h-5 w-5 flex-none" />
              {en ? c.en : c.fr}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-6 block">
        <span className={etiquette}>{t.autresConditions}</span>
        <textarea name="autresConditions" rows={2} maxLength={800} className={champ} />
      </label>
      <label className="mt-5 block">
        <span className={etiquette}>{t.medicaments}</span>
        <textarea name="medicaments" rows={3} maxLength={800} className={champ} />
      </label>
      <fieldset className="mt-6 border-0 p-0">
        <legend className="mb-3">{t.allergies}</legend>
        <div className="grid gap-x-8 gap-y-2.5 md:grid-cols-2">
          {ALLERGIES.map((c) => (
            <label key={c.v} className="flex items-start gap-2.5 leading-snug">
              <input type="checkbox" name="allergies" value={c.v} className="mt-0.5 h-5 w-5 flex-none" />
              {en ? c.en : c.fr}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-5 block">
        <span className={etiquette}>{t.autresAllergies}</span>
        <input name="autresAllergies" maxLength={400} className={champ} />
      </label>
      <div className="mt-5 flex flex-wrap gap-5">
        <label className="flex-[1_1_240px]">
          <span className={etiquette}>{t.grossesse}</span>
          <select name="grossesse" className={champ} defaultValue={T.fr.grossesseChoix[0]}>{options(t.grossesseChoix, T.fr.grossesseChoix)}</select>
        </label>
        <label className="flex-[1_1_240px]">
          <span className={etiquette}>{t.tabac}</span>
          <select name="tabac" className={champ} defaultValue={T.fr.tabacChoix[0]}>{options(t.tabacChoix, T.fr.tabacChoix)}</select>
        </label>
      </div>

      <h2 className={titre}>{t.dents}</h2>
      <label className="mt-5 block">
        <span className={etiquette}>{t.raison}</span>
        <input name="raison" maxLength={400} className={champ} />
      </label>
      <div className="mt-5 flex flex-wrap gap-5">
        <label className="flex-[1_1_200px]">
          <span className={etiquette}>{t.douleur}</span>
          <select name="douleur" className={champ} defaultValue={T.fr.douleurChoix[0]}>{options(t.douleurChoix, T.fr.douleurChoix)}</select>
        </label>
        <label className="flex-[1_1_200px]">
          <span className={etiquette}>{t.derniere}</span>
          <select name="derniere" className={champ} defaultValue={T.fr.derniereChoix[3]}>{options(t.derniereChoix, T.fr.derniereChoix)}</select>
        </label>
        <label className="flex-[1_1_200px]">
          <span className={etiquette}>{t.aise}</span>
          <select name="aise" className={champ} defaultValue={T.fr.aiseChoix[0]}>{options(t.aiseChoix, T.fr.aiseChoix)}</select>
        </label>
      </div>
      <label className="mt-5 block">
        <span className={etiquette}>{t.experience}</span>
        <textarea name="experience" rows={2} maxLength={600} className={champ} />
      </label>

      <h2 className={titre}>{t.consentTitre}</h2>
      <label className="mt-5 flex items-start gap-2.5 leading-snug">
        <input type="checkbox" name="consent1" required className="mt-0.5 h-5 w-5 flex-none" />
        {t.consent1}
      </label>
      <label className="mt-3 flex items-start gap-2.5 leading-snug">
        <input type="checkbox" name="consent2" required className="mt-0.5 h-5 w-5 flex-none" />
        <span>
          {t.consent2}{" "}
          <Link href={`/${lang}/confidentialite`} className="underline">
            {t.politique}
          </Link>
          .
        </span>
      </label>

      {message && (
        <p role="alert" className="mt-5 text-red-700">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={etat === "envoi"}
        className="mt-7 inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-[26px] text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        {etat === "envoi" ? t.envoi : t.envoyer}
      </button>
    </form>
  )
}
