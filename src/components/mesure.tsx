"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { getTranslations } from "@/lib/i18n"
import type { Locale } from "@/types"

/* --------------------------------------------------------------------------
 * Mesure d'audience (Google Analytics 4), avec consentement préalable.
 *
 * Loi 25 : aucun témoin de mesure avant un « oui » explicite. Le script de
 * Google n'est donc ajouté à la page qu'après l'acceptation, jamais avant ;
 * refuser est aussi simple qu'accepter, et le choix se change en tout temps
 * par le lien « Témoins de mesure » du pied de page.
 *
 * Rien ne s'affiche si ni NEXT_PUBLIC_GA_ID ni NEXT_PUBLIC_GADS_ID ne sont
 * définis.
 *
 * Deux événements, sans aucun contenu de formulaire :
 *  - clic_telephone : un clic sur un lien tel:
 *  - demande_envoyee : l'arrivée sur la page /merci
 *
 * Google Ads (facultatif) : avec NEXT_PUBLIC_GADS_ID (« AW-… ») et les
 * libellés de conversion, les mêmes deux gestes sont aussi transmis comme
 * conversions Google Ads, sous le même consentement.
 * ----------------------------------------------------------------------- */

const GA_ID = process.env.NEXT_PUBLIC_GA_ID
const ADS_ID = process.env.NEXT_PUBLIC_GADS_ID
const ADS_TEL = process.env.NEXT_PUBLIC_GADS_LABEL_TEL
const ADS_DEMANDE = process.env.NEXT_PUBLIC_GADS_LABEL_DEMANDE
/** Le premier identifiant défini charge le script ; l'autre s'y ajoute par « config ». */
const ID = GA_ID || ADS_ID

function conversionAds(libelle: string | undefined) {
  if (!ADS_ID || !libelle) return
  window.gtag?.("event", "conversion", { send_to: `${ADS_ID}/${libelle}` })
}
const CLE = "defacto-mesure"
const EVENEMENT_GERER = "defacto:gerer-mesure"

type Choix = "oui" | "non" | null

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function lireChoix(): Choix {
  try {
    const v = window.localStorage.getItem(CLE)
    return v === "oui" || v === "non" ? v : null
  } catch {
    return null
  }
}

function ecrireChoix(v: "oui" | "non") {
  try {
    window.localStorage.setItem(CLE, v)
  } catch {
    /* navigation privée : le choix vaut pour cette visite seulement */
  }
}

function chargerGa(id: string) {
  if (window.gtag) return
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag attend l'objet arguments lui-même, pas un tableau
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag("js", new Date())
  if (GA_ID) window.gtag("config", GA_ID)
  if (ADS_ID) window.gtag("config", ADS_ID)
  const s = document.createElement("script")
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(s)
}

/** Efface les témoins _ga posés par Google quand la personne retire son accord. */
function effacerTemoins() {
  const domaine = window.location.hostname.replace(/^www\./, "")
  for (const morceau of document.cookie.split(";")) {
    const nom = morceau.split("=")[0]?.trim()
    if (!nom || !nom.startsWith("_ga")) continue
    for (const d of ["", `; domain=${domaine}`, `; domain=.${domaine}`]) {
      document.cookie = `${nom}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`
    }
  }
}

export function Mesure({ lang }: { lang: Locale }) {
  const t = getTranslations(lang)
  const chemin = usePathname()
  const [choix, setChoix] = useState<Choix>(null)
  const [pret, setPret] = useState(false)
  const [ouvert, setOuvert] = useState(false)

  useEffect(() => {
    if (!ID) return
    const c = lireChoix()
    setChoix(c)
    setOuvert(c === null)
    setPret(true)
    const gerer = () => setOuvert(true)
    window.addEventListener(EVENEMENT_GERER, gerer)
    return () => window.removeEventListener(EVENEMENT_GERER, gerer)
  }, [])

  // Script et clics sur le téléphone, seulement après le « oui ».
  useEffect(() => {
    if (!ID || choix !== "oui") return
    chargerGa(ID)
    const clic = (e: MouseEvent) => {
      const lien = (e.target as Element | null)?.closest?.('a[href^="tel:"]')
      if (!lien) return
      if (GA_ID) window.gtag?.("event", "clic_telephone", { page_path: window.location.pathname })
      conversionAds(ADS_TEL)
    }
    document.addEventListener("click", clic)
    return () => document.removeEventListener("click", clic)
  }, [choix])

  // Une demande envoyée mène toujours à /merci.
  useEffect(() => {
    if (!ID || choix !== "oui" || !chemin) return
    if (!/\/merci\/?$/.test(chemin)) return
    if (GA_ID) window.gtag?.("event", "demande_envoyee", { langue: lang })
    conversionAds(ADS_DEMANDE)
  }, [chemin, choix, lang])

  if (!ID || !pret || !ouvert) return null

  const decider = (v: "oui" | "non") => {
    ecrireChoix(v)
    if (v === "non" && choix === "oui") {
      effacerTemoins()
      // Le script déjà chargé ne se décharge pas : on recharge la page pour qu'il disparaisse.
      window.location.reload()
      return
    }
    setChoix(v)
    setOuvert(false)
  }

  const bouton =
    "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-sm px-5 text-[15px] font-medium transition-colors"

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="mesure-titre"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[720px] rounded-sm bg-foreground p-5 text-white shadow-[0_12px_40px_rgba(0,0,0,0.3)] sm:inset-x-6 sm:bottom-6"
    >
      <p id="mesure-titre" className="m-0 font-display text-[20px] font-semibold">
        {t("mesure.titre")}
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-white/85">
        {t("mesure.texte")}{" "}
        <Link href={`/${lang}/confidentialite`} className="text-primary-pale underline underline-offset-4">
          {t("mesure.lien")}
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => decider("oui")}
          className={`${bouton} bg-primary text-primary-foreground hover:bg-primary-hover`}
        >
          {t("mesure.accepter")}
        </button>
        <button
          type="button"
          onClick={() => decider("non")}
          className={`${bouton} text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)] hover:bg-white/10`}
        >
          {t("mesure.refuser")}
        </button>
      </div>
    </div>
  )
}

/** Le lien du pied de page qui rouvre le choix. Absent si la mesure n'est pas configurée. */
export function LienTemoins({ libelle }: { libelle: string }) {
  if (!ID) return null
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(EVENEMENT_GERER))}
      className="cursor-pointer border-0 bg-transparent p-0 text-left text-inherit underline-offset-4 hover:underline"
    >
      {libelle}
    </button>
  )
}
