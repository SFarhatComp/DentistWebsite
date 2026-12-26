"use client"

import { useEffect, useRef, useState } from "react"
import { avecLogo } from "@/components/v2/logo"
import Link from "next/link"
import { getTranslationList, getTranslations } from "@/lib/i18n"
import type { Locale } from "@/types"
import { envoyerFormulaire } from "@/lib/envoi-formulaire"

/* --------------------------------------------------------------------------
 * Prise de rendez-vous, en trois temps, sur une seule page :
 *
 *   1. le motif (il fixe la durée) ;
 *   2. la date et l'heure, parmi les plages libres de l'agenda du studio ;
 *   3. les coordonnées. Sans elles, rien n'est envoyé : le rendez-vous
 *      n'existe pas.
 *
 * Chaque étape n'apparaît qu'une fois la précédente faite. La demande part
 * vers Netlify (courriel au studio, accusé au patient) et vers Ethos, où la
 * secrétaire fait l'appel de courtoisie qui confirme le rendez-vous.
 *
 * Les créneaux viennent de /api/disponibilites, qui lit l'agenda d'Ethos. La
 * plage est revérifiée juste avant l'envoi : si quelqu'un vient de la prendre,
 * la personne en choisit une autre sans perdre ses coordonnées.
 * Aucune question sur l'état de santé : elles se posent au téléphone.
 * ----------------------------------------------------------------------- */

interface Plage {
  debut: string
  fin: string
  libelle: string
}
interface Jour {
  date: string
  creneaux: Plage[]
}

/** Clés comprises par /api/disponibilites, dans l'ordre de rdv.motifs. */
const CLES_MOTIF = [
  "examen",
  "examen-nettoyage",
  "urgence",
  "consultation",
  "nettoyage",
  "prothese",
  "reparation",
  "autre",
]
const INDEX_URGENCE = 2
/** Motif « Consultation » : on demande laquelle, pour qu'Ethos classe la demande. */
const INDEX_CONSULTATION = 3

export function DemandeRendezVous({ lang }: { lang: Locale }) {
  const t = getTranslations(lang)
  const motifs = getTranslationList(lang, "rdv.motifs")
  const couvertures = getTranslationList(lang, "rdv.couvertures")

  const [motif, setMotif] = useState("")
  const consultations = getTranslationList(lang, "rdv.consultations")
  const [consultation, setConsultation] = useState("")
  const estConsultation = motifs.indexOf(motif) === INDEX_CONSULTATION
  const [jours, setJours] = useState<Jour[]>([])
  const [jour, setJour] = useState<string | null>(null)
  const [creneau, setCreneau] = useState<Plage | null>(null)
  const [chargement, setChargement] = useState(false)
  const [erreurPlages, setErreurPlages] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [consentement, setConsentement] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  const refDate = useRef<HTMLDivElement>(null)
  const refCoord = useRef<HTMLDivElement>(null)
  const refFormulaire = useRef<HTMLFormElement>(null)

  // Motif prérempli depuis l'adresse (?motif=…), lu après l'affichage pour
  // garder le formulaire dans le HTML servi.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("motif")
    if (!v) return
    const i = CLES_MOTIF.indexOf(v)
    const choisi = i >= 0 ? motifs[i] : motifs.includes(v) ? v : ""
    if (!choisi) return
    setMotif(choisi)
    // Arrivée depuis une annonce ou un lien direct : on amène le patient au formulaire.
    requestAnimationFrame(() => refFormulaire.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Le motif gouverne la durée : un nouveau motif recharge les plages.
  useEffect(() => {
    setJour(null)
    setCreneau(null)
    setJours([])
    if (!motif) return
    let vivant = true
    setChargement(true)
    setErreurPlages(null)
    const cle = CLES_MOTIF[motifs.indexOf(motif)] ?? "autre"
    fetch(`/api/disponibilites?motif=${encodeURIComponent(cle)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => {
        if (!vivant) return
        const liste: Jour[] = (d.jours ?? []).filter((j: Jour) => j.creneaux?.length)
        setJours(liste)
        setJour(liste[0]?.date ?? null)
      })
      .catch(() => vivant && setErreurPlages(t("rdv.erreurPlages")))
      .finally(() => vivant && setChargement(false))
    return () => {
      vivant = false
    }
  }, [motif]) // eslint-disable-line react-hooks/exhaustive-deps

  function choisirMotif(m: string) {
    setMotif(m)
    requestAnimationFrame(() => refDate.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
  }
  function choisirCreneau(c: Plage) {
    setCreneau(c)
    setErreur(null)
    requestAnimationFrame(() => refCoord.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
  }

  /** Vrai si la plage est encore offerte. En cas de doute (réseau), on laisse passer : Ethos signale les conflits. */
  async function encoreLibre(c: Plage): Promise<boolean> {
    try {
      const cle = CLES_MOTIF[motifs.indexOf(motif)] ?? "autre"
      const r = await fetch(`/api/disponibilites?motif=${encodeURIComponent(cle)}&verif=${Date.now()}`, { cache: "no-store" })
      if (!r.ok) return true
      const d = (await r.json()) as { jours?: Jour[] }
      const liste = (d.jours ?? []).filter((j) => j.creneaux?.length)
      if (liste.some((j) => j.creneaux.some((p) => p.debut === c.debut))) return true
      setJours(liste)
      setJour((j) => (liste.some((x) => x.date === j) ? j : liste[0]?.date ?? null))
      return false
    } catch {
      return true
    }
  }

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!motif || !creneau || !consentement || (estConsultation && !consultation)) return
    setErreur(null)
    setEnvoi(true)
    if (!(await encoreLibre(creneau))) {
      setErreur(t("rdv.plagePrise"))
      setEnvoi(false)
      refDate.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    try {
      await envoyerFormulaire("rendez-vous", new FormData(e.currentTarget))
      window.location.href = `/${lang}/merci?rdv=1`
    } catch {
      setErreur(t("rdv.erreur"))
      setEnvoi(false)
    }
  }

  const loc = lang === "fr" ? "fr-CA" : "en-CA"
  const jourCourt = (iso: string) => {
    const d = new Date(iso + "T12:00:00Z")
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(loc, { timeZone: "America/Toronto", ...o }).format(d)
    return { semaine: f({ weekday: "short" }).replace(".", ""), num: f({ day: "numeric" }), mois: f({ month: "short" }).replace(".", "") }
  }
  const heureLisible = (iso: string) =>
    new Intl.DateTimeFormat(loc, { timeZone: "America/Toronto", hour: "2-digit", minute: "2-digit", hour12: lang !== "fr" }).format(new Date(iso))

  const champ =
    "mt-1.5 h-12 w-full rounded-sm border border-foreground/25 bg-white px-3.5 text-[17px] transition-colors focus:border-primary focus:outline-none"
  const etiquette = "block text-foreground"
  const pastille = (actif: boolean) =>
    `cursor-pointer rounded-sm text-left transition-colors ${
      actif
        ? "border-0 bg-primary text-primary-foreground"
        : "border border-foreground/25 bg-white text-foreground hover:border-primary hover:text-primary"
    }`

  const creneauxDuJour = jours.find((j) => j.date === jour)?.creneaux ?? []
  const urgence = motifs.indexOf(motif) === INDEX_URGENCE

  return (
    <form id="formulaire" ref={refFormulaire} className="scroll-mt-24" name="rendez-vous" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" onSubmit={envoyer}>
      <input type="hidden" name="form-name" value="rendez-vous" />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="motif" value={motif} />
      <input type="hidden" name="consultation" value={estConsultation ? consultation : ""} />
      <p className="hidden">
        <label>
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      {/* 1. Motif */}
      <Etape numero="1" titre={t("rdv.etapeMotif")} />
      <div className="mt-6 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={t("rdv.etapeMotif")}>
        {motifs.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={motif === m}
            onClick={() => choisirMotif(m)}
            className={`${pastille(motif === m)} min-h-14 px-4 py-3 text-[16px] leading-snug`}
          >
            {m}
          </button>
        ))}
      </div>
      {estConsultation && (
        <div className="mt-6">
          <p className="m-0 text-foreground">{t("rdv.champConsultation")}</p>
          <div className="mt-3 flex flex-wrap gap-2.5" role="radiogroup" aria-label={t("rdv.champConsultation")}>
            {consultations.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={consultation === c}
                onClick={() => setConsultation(c)}
                className={`${pastille(consultation === c)} min-h-12 px-4 py-2.5 text-[16px] leading-snug`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      {urgence && (
        <p className="mt-5 rounded-sm border border-primary/40 bg-primary/5 p-4 text-[15px] leading-relaxed" role="note">
          {t("rdv.urgenceAvis")}{" "}
          <a href={`tel:${t("contact.phoneTel")}`} className="font-medium text-primary underline-offset-4 hover:underline">
            {t("contact.phoneDisplay")}
          </a>
        </p>
      )}

      {/* 2. Date et heure */}
      {motif && (
        <div ref={refDate} className="mt-14 scroll-mt-28">
          <Etape numero="2" titre={t("rdv.etapeDate")} />
          {chargement && <p className="mt-6 text-foreground/70">{t("rdv.chargementPlages")}</p>}
          {erreurPlages && !chargement && (
            <p className="mt-6 text-[15px] text-red-700" role="alert">
              {erreurPlages}
            </p>
          )}
          {erreur && (
            <p className="mt-6 text-[15px] text-red-700" role="alert">
              {erreur}
            </p>
          )}
          {!chargement && !erreurPlages && jours.length === 0 && <p className="mt-6 text-foreground/70">{t("rdv.aucunePlage")}</p>}

          {jours.length > 0 && (
            <>
              <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="radiogroup" aria-label={t("rdv.choisirJour")}>
                {jours.map((j) => {
                  const d = jourCourt(j.date)
                  const actif = j.date === jour
                  return (
                    <button
                      key={j.date}
                      type="button"
                      role="radio"
                      aria-checked={actif}
                      onClick={() => {
                        setJour(j.date)
                        setCreneau(null)
                      }}
                      className={`${pastille(actif)} flex min-w-[74px] shrink-0 flex-col items-center px-3 py-2.5 text-center`}
                    >
                      <span className="text-[12px] uppercase tracking-[0.12em] opacity-80">{d.semaine}</span>
                      <span className="font-display text-[26px] font-semibold leading-none">{d.num}</span>
                      <span className="text-[12px] opacity-80">{d.mois}</span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-6 text-[13px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-muted-foreground">
                {t("rdv.choisirHeure")}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label={t("rdv.choisirHeure")}>
                {creneauxDuJour.map((c) => (
                  <button
                    key={c.debut}
                    type="button"
                    role="radio"
                    aria-checked={creneau?.debut === c.debut}
                    onClick={() => choisirCreneau(c)}
                    className={`${pastille(creneau?.debut === c.debut)} min-h-11 px-4 text-[15px]`}
                  >
                    {heureLisible(c.debut)}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. Coordonnées : sans elles, le rendez-vous n'est pas pris. */}
      {creneau && (
        <div ref={refCoord} className="mt-14 scroll-mt-28">
          <input type="hidden" name="creneau" value={creneau.debut} />
          <input type="hidden" name="creneauFin" value={creneau.fin} />
          <input type="hidden" name="creneauLibelle" value={creneau.libelle} />

          <Etape numero="3" titre={t("rdv.etapeCoordonnees")} />

          <div className="mt-6 rounded-sm bg-surface p-5">
            <p className="m-0 font-display text-[24px] font-semibold leading-[1.2]">{creneau.libelle}</p>
            <p className="mt-1 text-foreground/85">
              {estConsultation && consultation ? `${t("rdv.consultationRecap")} : ${consultation}` : motif}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-5">
            <label className="flex-[1_1_100%]">
              <span className={etiquette}>{t("rdv.champNom")}</span>
              <input type="text" name="nom" required autoComplete="name" className={champ} />
            </label>
            <label className="flex-[1_1_240px]">
              <span className={etiquette}>{t("rdv.champTelephoneTexto")}</span>
              <input type="tel" name="telephone" required autoComplete="tel" inputMode="tel" className={champ} />
            </label>
            <label className="flex-[1_1_240px]">
              <span className={etiquette}>{t("rdv.champCourrielRequis")}</span>
              <input type="email" name="courriel" required autoComplete="email" className={champ} />
            </label>
            <label className="flex-[1_1_240px]">
              <span className={etiquette}>{t("rdv.champPremiereVisite")}</span>
              <select name="premiereVisite" required defaultValue={t("rdv.oui")} className={champ}>
                <option>{t("rdv.oui")}</option>
                <option>{t("rdv.non")}</option>
              </select>
            </label>
            <label className="flex-[1_1_240px]">
              <span className={etiquette}>{t("rdv.champCouverture")}</span>
              <select name="couverture" required defaultValue={couvertures[0]} className={champ}>
                {couvertures.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {urgence && (
              <label className="flex-[1_1_100%]">
                <span className={etiquette}>{t("rdv.champDouleur")}</span>
                <select name="douleur" required defaultValue={t("rdv.non")} className={champ}>
                  <option>{t("rdv.non")}</option>
                  <option>{t("rdv.douleurLegere")}</option>
                  <option>{t("rdv.douleurForte")}</option>
                </select>
              </label>
            )}
            <label className="flex-[1_1_100%]">
              <span className={etiquette}>{t("rdv.champPrecisions")}</span>
              <textarea name="precisions" rows={2} maxLength={400} className={`${champ} h-auto py-3`} />
            </label>
            <p className="m-0 flex-[1_1_100%] text-[15px] text-foreground/75">
              {t("rdv.noteFormulaire")}{" "}
              <Link href={`/${lang}/confidentialite`} className="text-primary underline-offset-4 hover:underline">
                {t("rdv.noteFormulaireLien")}
              </Link>
              .
            </p>
          </div>

          <label className="mt-6 flex cursor-pointer items-start gap-3 text-base leading-[1.4]">
            <input
              type="checkbox"
              name="consentement"
              value="oui"
              required
              checked={consentement}
              onChange={(e) => setConsentement(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
            />
            <span>{avecLogo(t("rdv.consentement"))}</span>
          </label>

          <p className="mt-6 text-[15px] text-foreground/80">{t("rdv.apresEnvoi")}</p>

          {erreur && (
            <p className="mt-4 text-[15px] text-red-700" role="alert">
              {erreur}
            </p>
          )}

          <button
            type="submit"
            disabled={!consentement || envoi}
            className="mt-6 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-sm border-0 bg-primary px-[26px] text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary"
          >
            {envoi ? t("rdv.envoiEnCours") : t("rdv.reserver")}
          </button>
        </div>
      )}
    </form>
  )
}

function Etape({ numero, titre }: { numero: string; titre: string }) {
  return (
    <div className="flex items-baseline gap-4 border-b border-foreground/15 pb-4">
      <span className="font-display text-[22px] leading-none text-muted-foreground">{numero}</span>
      <h3 className="m-0 font-display text-[27px] font-semibold leading-[1.2]">{titre}</h3>
    </div>
  )
}
