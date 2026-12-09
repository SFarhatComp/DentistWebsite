/* --------------------------------------------------------------------------
 * Accusé de réception envoyé à la personne qui a rempli un formulaire,
 * quand elle a laissé une adresse courriel.
 *
 * Volontairement court et sans aucun détail de santé : le courriel peut être lu
 * par d'autres. Pour un rendez-vous, seule la plage choisie y figure.
 * ----------------------------------------------------------------------- */

import type { NetlifyPayload } from "./types"
import { getString } from "./theme"

const HEURES_FR = "du lundi au jeudi de 12 h à 20 h et le samedi de 10 h à 14 h"
const HEURES_EN = "Monday to Thursday, 12 pm to 8 pm, and Saturday, 10 am to 2 pm"

/* Heures d'ouverture (heure de Montréal) : jour de la semaine (0 = dimanche) → [ouverture, fermeture]. */
const OUVERTURE: Record<number, [number, number]> = { 1: [12, 20], 2: [12, 20], 3: [12, 20], 4: [12, 20], 6: [10, 14] }

/** L'appel de courtoisie peut-il se faire dans les 30 minutes ? (au moins 30 min avant la fermeture) */
export function dansLesHeures(maintenant = new Date()): boolean {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(maintenant)
      .map((x) => [x.type, x.value])
  )
  const jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday)
  const h = OUVERTURE[jour]
  if (!h) return false
  const min = Number(p.hour) * 60 + Number(p.minute)
  return min >= h[0] * 60 && min <= h[1] * 60 - 30
}

function echapper(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string)
}

export function accuseReception(payload: NetlifyPayload): { to: string; subject: string; html: string; text: string } | null {
  const d = payload.data as Record<string, unknown>
  const courriel = (getString(d, "courriel") || getString(d, "email")).trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel)) return null
  const en = getString(d, "lang") === "en"
  const prenom = (getString(d, "nom") || getString(d, "name")).trim().split(/\s+/)[0] || ""
  const urgence = payload.form_name === "urgence"
  const rdv = payload.form_name === "rendez-vous"
  const plage = getString(d, "creneauLibelle").trim()
  const ouvert = dansLesHeures()
  const salut = en ? `Hello${prenom ? " " + prenom : ""},` : `Bonjour${prenom ? " " + prenom : ""},`
  const corpsRdv = en
    ? [
        `We have received your appointment request${plage ? " for " + plage : ""}. Thank you for choosing Studio Dentaire [de facto].`,
        ouvert
          ? "Our receptionist will give you a courtesy call within the next 30 minutes to confirm your appointment."
          : "Our receptionist will give you a courtesy call as soon as we reopen to confirm your appointment.",
        "Need to cancel or reach us? Call 514 863-7805.",
      ]
    : [
        `Nous avons bien reçu votre demande de rendez-vous${plage ? " pour le " + plage : ""}. Merci d'avoir choisi le Studio Dentaire [de facto].`,
        ouvert
          ? "Notre secrétaire vous fera un appel de courtoisie dans les 30 prochaines minutes pour confirmer votre rendez-vous."
          : "Notre secrétaire vous fera un appel de courtoisie dès notre réouverture pour confirmer votre rendez-vous.",
        "Pour annuler ou nous joindre, appelez au 514 863-7805.",
      ]
  const corpsAutre = en
    ? [
        "We have received your request. Thank you for reaching out to Studio Dentaire [de facto].",
        urgence
          ? "Since this is an emergency, we will call you back as soon as possible during office hours. If you have trouble breathing or swallowing, or significant facial swelling, go to the emergency room or call 911."
          : `A member of our team will contact you shortly, ${HEURES_EN}.`,
        "Need to reach us sooner? Call 514 863-7805.",
      ]
    : [
        "Nous avons bien reçu votre demande. Merci d'avoir écrit au Studio Dentaire [de facto].",
        urgence
          ? "Comme il s'agit d'une urgence, nous vous rappelons le plus vite possible pendant nos heures d'ouverture. Si vous avez de la difficulté à respirer ou à avaler, ou une enflure importante du visage, rendez-vous à l'urgence ou composez le 911."
          : `Une personne de notre équipe vous joindra sous peu, ${HEURES_FR}.`,
        "Besoin de nous parler plus tôt ? Appelez au 514 863-7805.",
      ]
  const corps = rdv ? corpsRdv : corpsAutre
  const fin = en ? "Studio Dentaire [de facto] · 728 Fleury Street East, Montréal" : "Studio Dentaire [de facto] · 728, rue Fleury Est, Montréal"
  const subject = rdv
    ? en
      ? "Your appointment request — Studio Dentaire [de facto]"
      : "Votre demande de rendez-vous — Studio Dentaire [de facto]"
    : en
      ? "We received your request — Studio Dentaire [de facto]"
      : "Nous avons bien reçu votre demande — Studio Dentaire [de facto]"
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#291B2E;max-width:560px">` +
    `<p>${echapper(salut)}</p>` +
    corps.map((l) => `<p>${echapper(l)}</p>`).join("") +
    `<p style="margin-top:24px;font-size:13px;color:#5E4A63">${echapper(fin)}<br>${en ? "This is an automatic message: please do not include health information in a reply." : "Ce message est automatique : n'y ajoutez pas de renseignements de santé si vous répondez."}</p></div>`
  const text = [salut, "", ...corps, "", fin].join("\n")
  return { to: courriel, subject, html, text }
}
