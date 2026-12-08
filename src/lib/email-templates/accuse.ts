/* --------------------------------------------------------------------------
 * Accusé de réception envoyé à la personne qui a rempli un formulaire,
 * quand elle a laissé une adresse courriel.
 *
 * Volontairement court et sans aucun détail de la demande : le courriel peut
 * être lu par d'autres, et la demande peut toucher la santé.
 * ----------------------------------------------------------------------- */

import type { NetlifyPayload } from "./types"
import { getString } from "./theme"

const HEURES_FR = "du lundi au jeudi de 12 h à 20 h et le samedi de 10 h à 14 h"
const HEURES_EN = "Monday to Thursday, 12 pm to 8 pm, and Saturday, 10 am to 2 pm"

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
  const salut = en ? `Hello${prenom ? " " + prenom : ""},` : `Bonjour${prenom ? " " + prenom : ""},`
  const corps = en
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
  const fin = en ? "Studio Dentaire [de facto] · 728 Fleury Street East, Montréal" : "Studio Dentaire [de facto] · 728, rue Fleury Est, Montréal"
  const subject = en ? "We received your request — Studio Dentaire [de facto]" : "Nous avons bien reçu votre demande — Studio Dentaire [de facto]"
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#291B2E;max-width:560px">` +
    `<p>${echapper(salut)}</p>` +
    corps.map((l) => `<p>${echapper(l)}</p>`).join("") +
    `<p style="margin-top:24px;font-size:13px;color:#5E4A63">${echapper(fin)}<br>${en ? "This is an automatic message: please do not include health information in a reply." : "Ce message est automatique : n'y ajoutez pas de renseignements de santé si vous répondez."}</p></div>`
  const text = [salut, "", ...corps, "", fin].join("\n")
  return { to: courriel, subject, html, text }
}
