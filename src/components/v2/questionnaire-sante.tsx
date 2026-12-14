"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import type { Locale } from "@/types"
import {
  ANTECEDENTS,
  ASPECTS,
  CONDITIONS_DROITE,
  CONDITIONS_GAUCHE,
  CRAINTE,
  DERNIERE,
  FREQ_ALCOOL,
  GENRES,
  LIENS_SIGNATAIRE,
  LIGNES_ON,
  OUI_NON,
  type LigneON,
  type Option,
} from "./questionnaire-defacto-schema"

/* --------------------------------------------------------------------------
 * Questionnaire médicodentaire avant la visite.
 *
 * Calqué sur le questionnaire papier De Facto (adapté du questionnaire
 * médicodentaire de l'ACDQ). Les réponses partent du navigateur directement
 * vers Ethos, sur le serveur du Studio (NAS, à la clinique). Ethos en fait un
 * PDF au gabarit du questionnaire De Facto et l'envoie à la boîte courriel du
 * Studio. Rien ne passe par Netlify et rien n'est gardé dans le navigateur.
 * ----------------------------------------------------------------------- */

const ETHOS = "https://centre.studiodefacto.ca/hooks/questionnaire"

const T = {
  fr: {
    confidentiel:
      "L'information contenue au questionnaire médicodentaire est nécessaire à la prestation de soins dentaires. Votre dossier dentaire est protégé par la loi et le secret professionnel. Il est conservé à la clinique et seuls le dentiste et le personnel autorisé peuvent le consulter et y faire des inscriptions.",
    perso: "Renseignements personnels",
    prenom: "Prénom",
    nom: "Nom",
    genre: "Genre",
    naissance: "Date de naissance",
    nam: "Numéro d'assurance maladie",
    namExp: "Expiration (AA / MM)",
    adresse: "Adresse",
    ville: "Ville",
    province: "Province",
    codePostal: "Code postal",
    coord: "Coordonnées",
    telDomicile: "Tél. domicile",
    telTravail: "Tél. travail",
    telCell: "Tél. cellulaire",
    courriel: "Courriel",
    urgence: "En cas d'urgence, appeler",
    urgNom: "Nom",
    urgLien: "Lien avec le patient",
    urgTel: "Tél. principal",
    urgCell: "Tél. cellulaire",
    joindre: "Laissez au moins un téléphone à 10 chiffres ou un courriel valide.",
    dentaire: "Informations dentaires",
    raison: "Raison de la visite",
    crainte: "Craignez-vous les traitements dentaires?",
    craintePrecis: "Précisez",
    derniere: "Dernière visite chez le dentiste",
    traitements: "Traitement(s) reçu(s) lors de cette visite",
    pano: "Avec radiographie dentaire panoramique (grande radiographie)?",
    intra: "Avec radiographies dentaires intra-orales (petites radiographies)?",
    intro2:
      "Ce questionnaire permettra au dentiste et à son personnel de prodiguer les meilleurs soins possibles et de réduire le risque de complication(s) médicale(s). Il est de votre intérêt d'y répondre avec attention et d'aviser le dentiste de tout changement à votre état de santé.",
    antecedents: "Antécédents médicaux",
    details: "Raison, détails et date (pour toute réponse Oui ci-dessus)",
    specifiez: "Spécifiez (produits naturels, anovulants ou hormones)",
    medicaments: "Médicaments",
    medicamentsAide:
      "Veuillez indiquer tous les médicaments (incluant anovulants et hormones) pris en ce moment ou au cours des 12 derniers mois. Un médicament par ligne, avec sa raison.",
    medicamentsGabarit: "Ex. : Ramipril 5 mg — pression",
    conditions: "Conditions actuelles ou passées",
    conditionsAide: "Veuillez répondre Oui ou Non pour chacune des conditions.",
    toutNon: "Répondre Non à toutes les questions restantes de cette section",
    precis: "Précisez",
    autresConditions: "Autres conditions médicales à mentionner",
    aspects: "Autres aspects",
    cigJour: "cig./jour",
    exFumeur: "ex-fumeur",
    verres: "verres",
    consent: "Consentement et identification",
    atteste: "J'ai rempli ce questionnaire médicodentaire au meilleur de ma connaissance.",
    signataire: "Nom de la personne qui remplit le questionnaire (en lettres moulées)",
    lien: "Cette personne est",
    mineur:
      "Si le patient est un mineur de moins de 14 ans : le titulaire de l'autorité parentale (incluant le parent) ou le tuteur. Si le patient est un mineur de 14 ans ou plus : le mineur lui-même, le titulaire de l'autorité parentale (incluant le parent) ou le tuteur.",
    accord:
      "J'accepte que le Studio Dentaire De Facto recueille ces renseignements de santé pour préparer et donner mes soins. Ils sont envoyés directement au système du Studio, sur son serveur à la clinique, qui en transmet une copie PDF à la boîte courriel professionnelle du Studio pour mon dossier. Ils sont revus avec moi à la visite.",
    politique: "Politique de confidentialité",
    envoyer: "Envoyer le questionnaire",
    envoi: "Envoi…",
    merciTitre: "Merci, c'est reçu.",
    merciTexte: "Le dentiste lira vos réponses avant votre visite et les revoit avec vous sur place.",
    erreur: "L'envoi n'a pas fonctionné. Réessayez, ou appelez-nous au 514 863-7805.",
    manque: "Il manque des réponses Oui / Non. La première est surlignée.",
  },
  en: {
    confidentiel:
      "The information in this medical and dental questionnaire is needed to provide dental care. Your dental record is protected by law and professional secrecy. It is kept at the clinic, and only the dentist and authorized staff may consult it or write in it.",
    perso: "Personal information",
    prenom: "First name",
    nom: "Last name",
    genre: "Gender",
    naissance: "Date of birth",
    nam: "Health insurance number",
    namExp: "Expiry (YY / MM)",
    adresse: "Address",
    ville: "City",
    province: "Province",
    codePostal: "Postal code",
    coord: "Contact information",
    telDomicile: "Home phone",
    telTravail: "Work phone",
    telCell: "Cell phone",
    courriel: "Email",
    urgence: "In case of emergency, call",
    urgNom: "Name",
    urgLien: "Relationship to patient",
    urgTel: "Main phone",
    urgCell: "Cell phone",
    joindre: "Leave at least one 10-digit phone number or a valid email.",
    dentaire: "Dental information",
    raison: "Reason for the visit",
    crainte: "Are you afraid of dental treatment?",
    craintePrecis: "Please explain",
    derniere: "Last visit to a dentist",
    traitements: "Treatment(s) received at that visit",
    pano: "With a panoramic dental X-ray (large X-ray)?",
    intra: "With intraoral dental X-rays (small X-rays)?",
    intro2:
      "This questionnaire allows the dentist and staff to provide the best possible care and to reduce the risk of medical complications. It is in your interest to answer it carefully and to tell the dentist about any change in your health.",
    antecedents: "Medical history",
    details: "Reason, details and date (for any Yes answer above)",
    specifiez: "Please specify (natural products, birth control pills or hormones)",
    medicaments: "Medications",
    medicamentsAide:
      "Please list all medications (including birth control pills and hormones) taken now or in the last 12 months. One medication per line, with its reason.",
    medicamentsGabarit: "E.g. Ramipril 5 mg — blood pressure",
    conditions: "Current or past conditions",
    conditionsAide: "Please answer Yes or No for each condition.",
    toutNon: "Answer No to all remaining questions in this section",
    precis: "Please specify",
    autresConditions: "Other medical conditions to mention",
    aspects: "Other aspects",
    cigJour: "cig./day",
    exFumeur: "former smoker",
    verres: "drinks",
    consent: "Consent and identification",
    atteste: "I have completed this medical and dental questionnaire to the best of my knowledge.",
    signataire: "Name of the person completing the questionnaire (in block letters)",
    lien: "This person is",
    mineur:
      "If the patient is a minor under 14: the holder of parental authority (including the parent) or the guardian. If the patient is a minor aged 14 or over: the minor, the holder of parental authority (including the parent) or the guardian.",
    accord:
      "I agree that Studio Dentaire De Facto collects this health information to prepare and provide my care. It is sent directly to the Studio's system, on its server at the clinic, which forwards a PDF copy to the Studio's business email inbox for my file. It is reviewed with me at the visit.",
    politique: "Privacy policy",
    envoyer: "Send the questionnaire",
    envoi: "Sending…",
    merciTitre: "Thank you, we have it.",
    merciTexte: "The dentist will read your answers before your visit and go over them with you.",
    erreur: "Sending failed. Please try again, or call us at 514 863-7805.",
    manque: "Some Yes / No answers are missing. The first one is highlighted.",
  },
} as const

type Txt = (typeof T)["fr"] | (typeof T)["en"]

/* Styles communs. */
const CHAMP =
  "mt-1.5 w-full rounded-sm border border-foreground/25 bg-white px-3.5 py-3 text-[17px] transition-colors focus:border-primary focus:outline-none"
const ETIQ = "block text-foreground"
const TITRE = "m-0 mt-12 border-t border-foreground/20 pt-6 font-display text-[26px] font-semibold"

function Champ(props: {
  nom: string
  label: string
  type?: string
  requis?: boolean
  large?: boolean
  auto?: string
  defaut?: string
  max?: number
  gabarit?: string
}) {
  return (
    <label className={props.large ? "flex-[1_1_100%]" : "flex-[1_1_220px]"}>
      <span className={ETIQ}>{props.label}</span>
      <input
        name={props.nom}
        type={props.type || "text"}
        required={props.requis}
        autoComplete={props.auto || "off"}
        defaultValue={props.defaut}
        maxLength={props.max || 120}
        placeholder={props.gabarit}
        className={CHAMP}
      />
    </label>
  )
}

/** Choix unique en pastilles (boutons radio stylés). */
function Choix(props: { nom: string; options: Option[]; en: boolean; requis?: boolean; petit?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-2">
      {props.options.map((o, i) => (
        <label key={o.v} className="cursor-pointer">
          <input type="radio" name={props.nom} value={o.v} required={props.requis && i === 0} className="peer sr-only" />
          <span
            className={
              "inline-flex items-center rounded-full border border-foreground/30 bg-white transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 " +
              (props.petit ? "min-h-9 px-3.5 text-[15px]" : "min-h-11 px-4")
            }
          >
            {props.en ? o.en : o.fr}
          </span>
        </label>
      ))}
    </span>
  )
}

function Case(props: { nom: string; label: string }) {
  return (
    <label className="inline-flex items-center gap-2 text-[15px]">
      <input type="checkbox" name={props.nom} className="h-[18px] w-[18px]" /> {props.label}
    </label>
  )
}

/** Une ligne Oui / Non, avec ses éventuels compléments. */
function Ligne(props: { l: LigneON; en: boolean; t: Txt; numero?: number }) {
  const { l, en, t } = props
  const lib = en ? l.en : l.fr
  if (l.titre) {
    return <p className="m-0 border-b border-foreground/10 py-3 font-medium">{lib}</p>
  }
  return (
    <div data-ligne={l.k} className={"border-b border-foreground/10 py-3 " + (l.sous ? "pl-6" : "")}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="min-w-0 flex-[1_1_180px] leading-snug">
          {props.numero ? <span className="mr-1.5 text-foreground/55">{props.numero}.</span> : null}
          {lib}
        </span>
        <Choix nom={"on_" + l.k} options={OUI_NON} en={en} requis petit />
      </div>
      {(l.extras || l.choix || l.precis) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-foreground/80">
          {l.choix && <Choix nom={l.choix.k} options={l.choix.options} en={en} petit />}
          {l.extras?.map((x) => <Case key={x.k} nom={x.k} label={en ? x.en : x.fr} />)}
          {l.precis && (
            <input name={l.precis} maxLength={200} placeholder={t.precis} className={CHAMP + " mt-0 flex-[1_1_220px] py-2 text-[15px]"} />
          )}
        </div>
      )}
    </div>
  )
}

export function QuestionnaireSante({ lang }: { lang: Locale }) {
  const en = lang === "en"
  const t = T[en ? "en" : "fr"]
  const [etat, setEtat] = useState<"saisie" | "envoi" | "fini" | "erreur">("saisie")
  const [message, setMessage] = useState("")
  const form = useRef<HTMLFormElement>(null)

  /** Coche Non partout où la section n'a pas encore de réponse. */
  function toutNon(lignes: LigneON[]) {
    const f = form.current
    if (!f) return
    for (const l of lignes) {
      if (l.titre) continue
      const deja = f.querySelector<HTMLInputElement>(`input[name="on_${l.k}"]:checked`)
      const non = f.querySelector<HTMLInputElement>(`input[name="on_${l.k}"][value="non"]`)
      if (!deja && non) non.checked = true
    }
  }

  /** Avant la validation du navigateur : met en évidence la première ligne Oui / Non sans réponse. */
  function verifierLignes(): boolean {
    const f = form.current
    if (!f) return true
    f.querySelectorAll("[data-ligne]").forEach((n) => n.classList.remove("bg-amber-50"))
    for (const l of LIGNES_ON) {
      if (!f.querySelector(`input[name="on_${l.k}"]:checked`)) {
        const n = f.querySelector(`[data-ligne="${l.k}"]`)
        if (n) {
          n.classList.add("bg-amber-50")
          n.scrollIntoView({ behavior: "smooth", block: "center" })
        }
        setMessage(t.manque)
        setEtat("erreur")
        return false
      }
    }
    return true
  }

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const g = (k: string) => String(f.get(k) || "").trim()
    const coche = (k: string) => f.get(k) === "on"

    const telValide = (v: string) => {
      const c = v.replace(/\D/g, "")
      return c.length === 10 || (c.length === 11 && c.startsWith("1"))
    }
    const courriel = g("courriel")
    const courrielOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel)
    const tel = [g("tel_cell"), g("tel_domicile"), g("tel_travail")].find(telValide) || ""
    if (!tel && !courrielOk) {
      setMessage(t.joindre)
      setEtat("erreur")
      return
    }

    /* Toutes les valeurs, par clé : c'est ce qu'Ethos lit pour bâtir le PDF. */
    const champs: Record<string, string | boolean> = {}
    for (const [k, v] of f.entries()) {
      if (k === "site_web" || k === "accord" || k === "atteste") continue
      const s = String(v).trim()
      if (s === "on") champs[k] = true
      else if (s) champs[k] = s
    }

    /* Résumé lisible pour la fiche Ethos (les questions toujours en français, pour l'équipe). */
    const fr = T.fr
    const lib = (l: Option[], v: string) => (l.find((o) => o.v === v) || { fr: v }).fr
    const r: [string, string][] = []
    const ajoute = (q: string, v: string) => {
      if (v) r.push([q, v])
    }
    const on = (k: string) => (g("on_" + k) === "oui" ? "Oui" : g("on_" + k) === "non" ? "Non" : "")
    ajoute(fr.genre, g("genre"))
    ajoute(fr.nam, [g("nam"), g("nam_exp") && "exp. " + g("nam_exp")].filter(Boolean).join(" — "))
    ajoute(fr.adresse, [g("adresse"), g("ville"), g("province"), g("code_postal")].filter(Boolean).join(", "))
    ajoute("Téléphones", [g("tel_domicile") && "dom. " + g("tel_domicile"), g("tel_travail") && "trav. " + g("tel_travail"), g("tel_cell") && "cell. " + g("tel_cell")].filter(Boolean).join(" ; "))
    ajoute(fr.urgence, [g("urg_nom"), g("urg_lien"), g("urg_tel"), g("urg_cell")].filter(Boolean).join(" — "))
    ajoute(fr.raison, g("raison"))
    ajoute(fr.crainte, [g("crainte") && lib(CRAINTE, g("crainte")), g("crainte_precis")].filter(Boolean).join(" — "))
    ajoute(fr.derniere, [g("derniere") && lib(DERNIERE, g("derniere")), g("traitements")].filter(Boolean).join(" — "))
    ajoute("Radiographie panoramique", on("pano"))
    ajoute("Radiographies intra-orales", on("intra"))
    ANTECEDENTS.forEach((l, i) => {
      const x = (l.extras || []).filter((e) => coche(e.k)).map((e) => e.fr)
      ajoute(i + 1 + ". " + l.fr, [on(l.k), ...x].join(" — "))
    })
    ajoute(fr.details, g("details"))
    ajoute(fr.specifiez, g("specifiez"))
    ajoute(fr.medicaments, g("medicaments_liste") || "Aucun indiqué")
    const ouis = [...CONDITIONS_GAUCHE, ...CONDITIONS_DROITE]
      .filter((l) => !l.titre && g("on_" + l.k) === "oui")
      .map((l) => {
        const plus = [l.choix && g(l.choix.k), ...(l.extras || []).filter((e) => coche(e.k)).map((e) => e.fr), l.precis && g(l.precis)].filter(Boolean)
        return l.fr.replace(/ :$/, "") + (plus.length ? " (" + plus.join(", ") + ")" : "")
      })
    ajoute("Conditions — réponses Oui", ouis.join(" ; ") || "Aucune")
    ajoute(fr.autresConditions, g("autres_conditions"))
    for (const l of ASPECTS) {
      let v = on(l.k)
      if (l.k === "fume") v = [v, g("cig_jour") && g("cig_jour") + " cig./jour", coche("ex_fumeur") && "ex-fumeur"].filter(Boolean).join(" — ")
      if (l.k === "alcool") v = [v, g("verres") && g("verres") + " verres " + lib(FREQ_ALCOOL, g("alcool_freq"))].filter(Boolean).join(" — ")
      ajoute(l.fr, v)
    }
    ajoute("Rempli par", [g("signataire"), lib(LIENS_SIGNATAIRE, g("lien_signataire"))].filter(Boolean).join(" — "))

    setEtat("envoi")
    setMessage("")
    try {
      const rep = await fetch(ETHOS, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          nom: [g("prenom"), g("nom")].filter(Boolean).join(" "),
          naissance: g("naissance"),
          tel: tel,
          courriel: courrielOk ? courriel : "",
          langue: en ? "en" : "fr",
          consentement: coche("accord") && coche("atteste"),
          site_web: g("site_web"),
          reponses: r.map(([q, v]) => [q.slice(0, 160), v.slice(0, 800)]),
          formulaire: { modele: "defacto-acdq-2023-12", champs },
        }),
      })
      if (!rep.ok) {
        const j = await rep.json().catch(() => null)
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

  const boutonNon = (lignes: LigneON[]) => (
    <button type="button" onClick={() => toutNon(lignes)} className="mt-4 text-[15px] text-foreground/70 underline underline-offset-4 hover:text-foreground">
      {t.toutNon}
    </button>
  )

  return (
    <form
      ref={form}
      onSubmit={envoyer}
      onClickCapture={(e) => {
        /* Le bouton d'envoi vérifie d'abord les lignes Oui / Non, pour un message clair. */
        if ((e.target as HTMLElement).closest("button[type=submit]") && !verifierLignes()) e.preventDefault()
      }}
      className="text-[17px]"
      autoComplete="on"
    >
      <p className="hidden">
        <label>
          Ne pas remplir <input name="site_web" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <p className="m-0 rounded-md border border-foreground/15 bg-white p-5 text-[15px] leading-relaxed text-foreground/75">{t.confidentiel}</p>

      {/* Renseignements personnels */}
      <h2 className={TITRE}>{t.perso}</h2>
      <div className="mt-5 flex flex-wrap gap-5">
        <Champ nom="prenom" label={t.prenom} requis auto="given-name" max={60} />
        <Champ nom="nom" label={t.nom} requis auto="family-name" max={60} />
        <div className="flex-[1_1_220px]">
          <span className={ETIQ}>{t.genre}</span>
          <div className="mt-2">
            <Choix nom="genre" options={GENRES} en={en} />
          </div>
        </div>
        <Champ nom="naissance" label={t.naissance} type="date" requis auto="bday" />
        <Champ nom="nam" label={t.nam} max={20} gabarit="ABCD 1234 5678" />
        <Champ nom="nam_exp" label={t.namExp} max={7} gabarit="AA / MM" />
        <Champ nom="adresse" label={t.adresse} large auto="street-address" />
        <Champ nom="ville" label={t.ville} auto="address-level2" max={60} />
        <Champ nom="province" label={t.province} auto="address-level1" defaut="Québec" max={40} />
        <Champ nom="code_postal" label={t.codePostal} auto="postal-code" max={10} />
      </div>

      {/* Coordonnées */}
      <h2 className={TITRE}>{t.coord}</h2>
      <p className="mt-2 text-[15px] text-foreground/65">{t.joindre}</p>
      <div className="mt-4 flex flex-wrap gap-5">
        <Champ nom="tel_cell" label={t.telCell} type="tel" auto="tel" max={20} />
        <Champ nom="tel_domicile" label={t.telDomicile} type="tel" max={20} />
        <Champ nom="tel_travail" label={t.telTravail} type="tel" max={20} />
        <Champ nom="courriel" label={t.courriel} type="email" auto="email" max={120} />
      </div>
      <p className="mb-0 mt-7 font-medium">{t.urgence}</p>
      <div className="mt-3 flex flex-wrap gap-5">
        <Champ nom="urg_nom" label={t.urgNom} max={80} />
        <Champ nom="urg_lien" label={t.urgLien} max={60} />
        <Champ nom="urg_tel" label={t.urgTel} type="tel" max={20} />
        <Champ nom="urg_cell" label={t.urgCell} type="tel" max={20} />
      </div>

      {/* Informations dentaires */}
      <h2 className={TITRE}>{t.dentaire}</h2>
      <div className="mt-5 flex flex-wrap gap-5">
        <Champ nom="raison" label={t.raison} large max={300} />
      </div>
      <div className="mt-6">
        <span className={ETIQ}>{t.crainte}</span>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Choix nom="crainte" options={CRAINTE} en={en} />
          <input name="crainte_precis" maxLength={200} placeholder={t.craintePrecis} className={CHAMP + " mt-0 flex-[1_1_220px]"} />
        </div>
      </div>
      <div className="mt-6">
        <span className={ETIQ}>{t.derniere}</span>
        <div className="mt-2">
          <Choix nom="derniere" options={DERNIERE} en={en} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-5">
        <Champ nom="traitements" label={t.traitements} large max={300} />
      </div>
      <div className="mt-3">
        <Ligne l={{ k: "pano", fr: T.fr.pano, en: T.en.pano }} en={en} t={t} />
        <Ligne l={{ k: "intra", fr: T.fr.intra, en: T.en.intra }} en={en} t={t} />
      </div>

      <p className="mt-10 rounded-md bg-foreground/[0.04] p-5 text-[15px] leading-relaxed text-foreground/80">{t.intro2}</p>

      {/* Antécédents médicaux */}
      <h2 className={TITRE}>{t.antecedents}</h2>
      <div className="mt-3">
        {ANTECEDENTS.map((l, i) => (
          <Ligne key={l.k} l={l} en={en} t={t} numero={i + 1} />
        ))}
      </div>
      <label className="mt-6 block">
        <span className={ETIQ}>{t.details}</span>
        <textarea name="details" rows={3} maxLength={800} className={CHAMP} />
      </label>
      <label className="mt-5 block">
        <span className={ETIQ}>{t.specifiez}</span>
        <input name="specifiez" maxLength={300} className={CHAMP} />
      </label>

      {/* Médicaments */}
      <h2 className={TITRE}>{t.medicaments}</h2>
      <label className="mt-4 block">
        <span className="block text-[15px] leading-relaxed text-foreground/75">{t.medicamentsAide}</span>
        <textarea name="medicaments_liste" rows={5} maxLength={1200} placeholder={t.medicamentsGabarit} className={CHAMP} />
      </label>

      {/* Conditions */}
      <h2 className={TITRE}>{t.conditions}</h2>
      <p className="mt-2 text-[15px] text-foreground/65">{t.conditionsAide}</p>
      <div className="mt-3 grid gap-x-10 md:grid-cols-2">
        <div>
          {CONDITIONS_GAUCHE.map((l) => (
            <Ligne key={l.k} l={l} en={en} t={t} />
          ))}
        </div>
        <div>
          {CONDITIONS_DROITE.map((l) => (
            <Ligne key={l.k} l={l} en={en} t={t} />
          ))}
        </div>
      </div>
      {boutonNon([...CONDITIONS_GAUCHE, ...CONDITIONS_DROITE])}
      <label className="mt-6 block">
        <span className={ETIQ}>{t.autresConditions}</span>
        <textarea name="autres_conditions" rows={2} maxLength={600} className={CHAMP} />
      </label>

      {/* Autres aspects */}
      <h2 className={TITRE}>{t.aspects}</h2>
      <div className="mt-3">
        {ASPECTS.map((l) => (
          <div key={l.k}>
            <Ligne l={l} en={en} t={t} />
            {l.k === "fume" && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-foreground/10 py-3 pl-6 text-[15px]">
                <label className="inline-flex items-center gap-2">
                  <input name="cig_jour" inputMode="numeric" maxLength={3} className={CHAMP + " mt-0 w-20 py-2 text-[15px]"} /> {t.cigJour}
                </label>
                <Case nom="ex_fumeur" label={t.exFumeur} />
              </div>
            )}
            {l.k === "alcool" && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-foreground/10 py-3 pl-6 text-[15px]">
                <label className="inline-flex items-center gap-2">
                  <input name="verres" inputMode="numeric" maxLength={3} className={CHAMP + " mt-0 w-20 py-2 text-[15px]"} /> {t.verres}
                </label>
                <Choix nom="alcool_freq" options={FREQ_ALCOOL} en={en} petit />
              </div>
            )}
          </div>
        ))}
      </div>
      {boutonNon(ASPECTS)}

      {/* Consentement */}
      <h2 className={TITRE}>{t.consent}</h2>
      <label className="mt-5 flex items-start gap-2.5 leading-snug">
        <input type="checkbox" name="atteste" required className="mt-0.5 h-5 w-5 flex-none" />
        <span className="font-medium">{t.atteste}</span>
      </label>
      <div className="mt-5 flex flex-wrap gap-5">
        <Champ nom="signataire" label={t.signataire} requis large max={80} />
      </div>
      <div className="mt-5">
        <span className={ETIQ}>{t.lien}</span>
        <div className="mt-2">
          <Choix nom="lien_signataire" options={LIENS_SIGNATAIRE} en={en} requis />
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-foreground/60">* {t.mineur}</p>
      </div>
      <label className="mt-5 flex items-start gap-2.5 leading-snug">
        <input type="checkbox" name="accord" required className="mt-0.5 h-5 w-5 flex-none" />
        <span>
          {t.accord}{" "}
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
