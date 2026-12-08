"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { envoyerFormulaire } from "@/lib/envoi-formulaire"
import type { Locale } from "@/types"

/* --------------------------------------------------------------------------
 * Bulle « Écrivez-nous » : un message court, sans quitter la page.
 *
 * Passe par le formulaire « contact » : même chemin que la page Contact
 * (Netlify, courriel au Studio, et Ethos où l'équipe répond). Absente des
 * pages qui ont déjà leur propre formulaire.
 * ----------------------------------------------------------------------- */

const TXT = {
  fr: {
    bouton: "Écrivez-nous",
    titre: "Une question ?",
    intro: "Laissez-nous un mot : on vous répond par téléphone, texto ou courriel, aux heures d'ouverture.",
    nom: "Votre nom",
    joindre: "Téléphone ou courriel",
    message: "Votre message",
    consent: "J'accepte que le Studio me contacte au sujet de ce message, selon la",
    politique: "politique de confidentialité",
    envoyer: "Envoyer",
    envoi: "Envoi…",
    merci: "Merci ! Votre message est bien parti. On vous répond rapidement.",
    erreur: "L'envoi n'a pas fonctionné. Appelez-nous au 514 863-7805.",
    fermer: "Fermer",
    joindreInvalide: "Laissez un numéro à 10 chiffres ou une adresse courriel.",
  },
  en: {
    bouton: "Message us",
    titre: "A question?",
    intro: "Leave us a note: we will reply by phone, text or email during office hours.",
    nom: "Your name",
    joindre: "Phone or email",
    message: "Your message",
    consent: "I agree that the Studio may contact me about this message, under the",
    politique: "privacy policy",
    envoyer: "Send",
    envoi: "Sending…",
    merci: "Thank you! Your message was sent. We will get back to you shortly.",
    erreur: "Sending failed. Please call us at 514 863-7805.",
    fermer: "Close",
    joindreInvalide: "Leave a 10-digit phone number or an email address.",
  },
} as const

export function BulleMessage({ lang }: { lang: Locale }) {
  const t = TXT[lang === "en" ? "en" : "fr"]
  const chemin = usePathname() || ""
  const [ouvert, setOuvert] = useState(false)
  const [etat, setEtat] = useState<"saisie" | "envoi" | "fini" | "erreur">("saisie")
  const [nom, setNom] = useState("")
  const [joindre, setJoindre] = useState("")
  const [message, setMessage] = useState("")
  const [consent, setConsent] = useState(false)
  const [invalide, setInvalide] = useState(false)

  if (/\/(contact|merci|rendez-vous|urgence|nouveau-patient|questionnaire)(\/|$)/.test(chemin)) return null

  async function envoyer(e: React.FormEvent) {
    e.preventDefault()
    const v = joindre.trim()
    const estCourriel = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    const chiffres = v.replace(/\D/g, "")
    const estTel = chiffres.length === 10 || (chiffres.length === 11 && chiffres.startsWith("1"))
    if (!estCourriel && !estTel) {
      setInvalide(true)
      return
    }
    setInvalide(false)
    setEtat("envoi")
    const champs = new URLSearchParams({
      lang,
      name: nom.trim(),
      email: estCourriel ? v : "",
      phone: estTel ? v : "",
      subject: "general",
      message: message.trim(),
      consent_contact: consent ? "oui" : "non",
      consent_privacy: consent ? "oui" : "non",
    })
    try {
      await envoyerFormulaire("contact", champs)
      setEtat("fini")
    } catch {
      setEtat("erreur")
    }
  }

  const champ =
    "mt-1 w-full rounded-sm border border-foreground/25 bg-white px-3 py-2.5 text-[16px] text-foreground focus:border-primary focus:outline-none"

  return (
    <div className="fixed bottom-4 right-4 z-40 print:hidden">
      {ouvert ? (
        <div
          role="dialog"
          aria-label={t.titre}
          className="w-[min(92vw,360px)] rounded-md border border-foreground/15 bg-background p-5 text-foreground shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="m-0 font-display text-[22px] leading-tight">{t.titre}</p>
            <button
              type="button"
              onClick={() => setOuvert(false)}
              aria-label={t.fermer}
              className="-mr-1 -mt-1 flex h-11 w-11 items-center justify-center rounded-sm text-[22px] hover:bg-foreground/5"
            >
              ×
            </button>
          </div>
          {etat === "fini" ? (
            <p className="mt-3 text-[16px] leading-relaxed">{t.merci}</p>
          ) : (
            <form onSubmit={envoyer} className="mt-2 space-y-3">
              <p className="m-0 text-[15px] leading-snug text-foreground/75">{t.intro}</p>
              <label className="block text-[15px]">
                {t.nom}
                <input required className={champ} value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" />
              </label>
              <label className="block text-[15px]">
                {t.joindre}
                <input
                  required
                  className={champ}
                  value={joindre}
                  onChange={(e) => setJoindre(e.target.value)}
                  autoComplete="tel"
                  aria-invalid={invalide}
                />
              </label>
              {invalide && <p className="m-0 text-[14px] text-red-700">{t.joindreInvalide}</p>}
              <label className="block text-[15px]">
                {t.message}
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  className={champ}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>
              <label className="flex items-start gap-2 text-[14px] leading-snug">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4"
                />
                <span>
                  {t.consent}{" "}
                  <Link href={`/${lang}/confidentialite`} className="underline">
                    {t.politique}
                  </Link>
                  .
                </span>
              </label>
              {etat === "erreur" && <p className="m-0 text-[14px] text-red-700">{t.erreur}</p>}
              <button
                type="submit"
                disabled={etat === "envoi"}
                className="h-12 w-full rounded-sm bg-primary text-[16px] font-medium text-white disabled:opacity-60"
              >
                {etat === "envoi" ? t.envoi : t.envoyer}
              </button>
            </form>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setOuvert(true)
            setEtat("saisie")
          }}
          className="flex h-12 items-center gap-2 rounded-full bg-primary px-5 text-[16px] font-medium text-white shadow-lg hover:opacity-95"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {t.bouton}
        </button>
      )}
    </div>
  )
}
