import { createSign } from "node:crypto"
import type { Intervalle } from "@/lib/disponibilites"

/* --------------------------------------------------------------------------
 * Liaison avec Google Agenda, par un compte de service.
 *
 * Trois usages, chacun avec le minimum de droits :
 *
 *  1. Périodes occupées (FreeBusy) de l'agenda de la clinique —
 *     GOOGLE_CALENDAR_ID (plusieurs agendas permis, séparés par des virgules).
 *     FreeBusy ne renvoie que des intervalles : ni titre, ni invité, ni
 *     description. Ce point d'entrée ne peut donc pas divulguer le contenu
 *     des rendez-vous, même appelé directement.
 *
 *  2. Fenêtres offertes en ligne — GOOGLE_PLAGES_CALENDAR_ID (facultatif).
 *     On ne demande à Google que le début et la fin de chaque événement.
 *
 *  3. Inscription des demandes reçues — GOOGLE_DEMANDES_CALENDAR_ID
 *     (facultatif). Chaque demande devient un événement « [À SAISIR] »
 *     qui bloque aussitôt le créneau pour les visiteurs suivants. Seul cet
 *     usage demande le droit d'écriture.
 *
 * On passe par l'API et non par l'adresse iCal privée : le flux iCal est mis
 * en cache par Google pendant des heures, et il livre les récurrences en
 * lignes RRULE brutes, qu'il faudrait développer soi-même.
 * ----------------------------------------------------------------------- */

const LECTURE = "https://www.googleapis.com/auth/calendar.readonly"
const ECRITURE = "https://www.googleapis.com/auth/calendar.events"

interface Creds {
  email: string
  cle: string
  agendas: string[]
}

export function lireCreds(): Creds | null {
  const email = process.env.GOOGLE_SA_EMAIL
  const cle = process.env.GOOGLE_SA_PRIVATE_KEY
  const agendas = (process.env.GOOGLE_CALENDAR_ID || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
  if (!email || !cle || agendas.length === 0) return null
  // Les variables d'environnement Netlify gardent les sauts de ligne sous la
  // forme \n littérale : sans cette reprise, la clé est refusée par OpenSSL.
  return { email, cle: cle.replace(/\\n/g, "\n"), agendas }
}

export const agendaPlages = () => process.env.GOOGLE_PLAGES_CALENDAR_ID?.trim() || null
export const agendaDemandes = () => process.env.GOOGLE_DEMANDES_CALENDAR_ID?.trim() || null

function b64url(s: string | Buffer): string {
  return Buffer.from(s).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

// Jetons gardés en mémoire tant que la fonction reste chaude : évite un
// échange OAuth à chaque visiteur.
const cache = new Map<string, { jeton: string; expire: number }>()

/** Échange un JWT signé contre un jeton d'accès (flux « two-legged OAuth »). */
async function jeton(c: Creds, scope: string): Promise<string> {
  const k = cache.get(scope)
  if (k && k.expire > Date.now() + 60000) return k.jeton

  const now = Math.floor(Date.now() / 1000)
  const entete = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))
  const corps = b64url(
    JSON.stringify({ iss: c.email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })
  )
  const sign = createSign("RSA-SHA256")
  sign.update(`${entete}.${corps}`)
  const signature = b64url(sign.sign(c.cle))

  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${entete}.${corps}.${signature}`,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`jeton refusé (${r.status})`)
  const j = (await r.json()) as { access_token?: string; expires_in?: number }
  if (!j.access_token) throw new Error("jeton absent de la réponse")
  cache.set(scope, { jeton: j.access_token, expire: Date.now() + (j.expires_in ?? 3600) * 1000 })
  return j.access_token
}

function exigerCreds(): Creds {
  const c = lireCreds()
  if (!c) throw new Error("agenda non configuré")
  return c
}

/** L'agenda des demandes bloque aussi les créneaux, qu'il soit listé ou non. */
function tousLesAgendasOccupes(c: Creds): string[] {
  const d = agendaDemandes()
  return d && !c.agendas.includes(d) ? [...c.agendas, d] : c.agendas
}

/** Intervalles occupés entre deux instants, tous agendas de la clinique confondus. */
export async function periodesOccupees(debut: Date, fin: Date): Promise<Intervalle[]> {
  const c = exigerCreds()
  const t = await jeton(c, LECTURE)
  const r = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
    method: "POST",
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      timeMin: debut.toISOString(),
      timeMax: fin.toISOString(),
      items: tousLesAgendasOccupes(c).map((id) => ({ id })),
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`freeBusy a répondu ${r.status}`)

  const j = (await r.json()) as {
    calendars?: Record<string, { busy?: Intervalle[]; errors?: { reason: string }[] }>
  }
  const out: Intervalle[] = []
  for (const id of tousLesAgendasOccupes(c)) {
    const cal = j.calendars?.[id]
    // Le cas courant : l'agenda n'a pas été partagé avec le compte de service.
    if (cal?.errors?.length) throw new Error(`agenda ${id} inaccessible (${cal.errors.map((e) => e.reason).join(", ")})`)
    out.push(...(cal?.busy ?? []))
  }
  return out
}

/**
 * Fenêtres offertes en ligne, lues dans l'agenda GOOGLE_PLAGES_CALENDAR_ID.
 * Récurrences développées par Google (singleEvents). Seuls le début, la fin
 * et l'état sont demandés.
 */
export async function fenetresAgenda(debut: Date, fin: Date): Promise<Intervalle[]> {
  const id = agendaPlages()
  if (!id) throw new Error("agenda des plages non configuré")
  const c = exigerCreds()
  const t = await jeton(c, LECTURE)
  const q = new URLSearchParams({
    timeMin: debut.toISOString(),
    timeMax: fin.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "500",
    fields: "items(start,end,status)",
  })
  const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events?${q}`, {
    headers: { Authorization: `Bearer ${t}` },
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error(`events.list a répondu ${r.status}`)
  const j = (await r.json()) as {
    items?: { status?: string; start?: { dateTime?: string }; end?: { dateTime?: string } }[]
  }
  // Les événements « toute la journée » n'ont pas d'heure : ignorés.
  return (j.items ?? [])
    .filter((e) => e.status !== "cancelled" && e.start?.dateTime && e.end?.dateTime)
    .map((e) => ({ start: e.start!.dateTime!, end: e.end!.dateTime! }))
}

export interface NouvelleDemande {
  /** Identifiant stable (soumission Netlify) : une relivraison ne crée pas de doublon. */
  cle?: string
  titre: string
  description: string
  debut: Date
  fin: Date
}

/** Inscrit une demande dans l'agenda GOOGLE_DEMANDES_CALENDAR_ID. */
export async function inscrireDemande(d: NouvelleDemande): Promise<"cree" | "existe"> {
  const id = agendaDemandes()
  if (!id) throw new Error("agenda des demandes non configuré")
  const c = exigerCreds()
  const t = await jeton(c, ECRITURE)

  // Identifiant d'événement : base32hex minuscule (a–v, 0–9), 5 à 1024 car.
  const evId = d.cle ? `dfweb${d.cle.toLowerCase().replace(/[^a-v0-9]/g, "")}` : undefined

  const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events`, {
    method: "POST",
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      ...(evId && evId.length >= 5 ? { id: evId } : {}),
      summary: d.titre,
      description: d.description,
      start: { dateTime: d.debut.toISOString(), timeZone: "America/Toronto" },
      end: { dateTime: d.fin.toISOString(), timeZone: "America/Toronto" },
      // Opaque : le créneau apparaît occupé aux visiteurs suivants.
      transparency: "opaque",
      colorId: "6",
      reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 15 }] },
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (r.status === 409) return "existe"
  if (!r.ok) throw new Error(`events.insert a répondu ${r.status}`)
  return "cree"
}
