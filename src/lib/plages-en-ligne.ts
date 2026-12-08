/* --------------------------------------------------------------------------
 * Plages ouvertes à la prise de rendez-vous en ligne.
 *
 * C'est LE fichier à modifier pour changer ce que le site propose. Deux façons
 * de définir les plages, au choix :
 *
 *  1. Ici, dans PLAGES_PAR_JOUR (par défaut : les heures d'ouverture).
 *
 *  2. Dans Google Agenda, sans toucher au code : créer un agenda dédié, par
 *     exemple « Plages web », y dessiner des événements (récurrents ou non)
 *     sur les heures qu'on veut offrir en ligne, puis mettre l'identifiant de
 *     cet agenda dans la variable GOOGLE_PLAGES_CALENDAR_ID sur Netlify.
 *     Quand cette variable existe, les événements de cet agenda REMPLACENT le
 *     tableau ci-dessous. Voir docs/agenda-google.md.
 *
 * Dans les deux cas, les rendez-vous déjà inscrits dans l'agenda de la
 * clinique (GOOGLE_CALENDAR_ID) sont retirés des plages proposées.
 * ----------------------------------------------------------------------- */

export interface Fenetre {
  /** Heure locale de Montréal, « HH:MM ». */
  debut: string
  fin: string
}

/**
 * Fenêtres offertes en ligne, par jour de semaine (0 = dimanche).
 * Un tableau vide : aucune plage en ligne ce jour-là.
 * Plusieurs fenêtres par jour sont permises, par ex. midi et soir.
 */
export const PLAGES_PAR_JOUR: Record<number, Fenetre[]> = {
  0: [],
  1: [{ debut: "12:00", fin: "20:00" }],
  2: [{ debut: "12:00", fin: "20:00" }],
  3: [{ debut: "12:00", fin: "20:00" }],
  4: [{ debut: "12:00", fin: "20:00" }],
  5: [], // vendredi : le Dr Ramdani pratique ailleurs
  6: [{ debut: "10:00", fin: "14:00" }],
}

/** Délai minimal entre la demande et le rendez-vous, en heures. */
export const DELAI_MINIMAL_HEURES = 18

/** Nombre de jours proposés à l'avance. */
export const HORIZON_JOURS = 21

/** Écart entre deux débuts proposés, en minutes. */
export const PAS_MINUTES = 30

/**
 * Jours fermés : Noël, Jour de l'An et jours fériés du Québec.
 * Calculés chaque année, aucune mise à jour annuelle nécessaire.
 * Ajouter ici des dates ponctuelles (« AAAA-MM-JJ ») au besoin.
 */
export const FERMETURES_PONCTUELLES: string[] = []

function iso(a: number, m: number, j: number): string {
  return `${a}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`
}

/** Dimanche de Pâques (algorithme de Meeus). */
function paques(a: number): { m: number; j: number } {
  const b = a % 19
  const c = Math.floor(a / 100)
  const d = a % 100
  const e = Math.floor(c / 4)
  const f = c % 4
  const g = Math.floor((c + 8) / 25)
  const h = Math.floor((c - g + 1) / 3)
  const i = (19 * b + c - e - h + 15) % 30
  const k = Math.floor(d / 4)
  const l = d % 4
  const mm = (32 + 2 * f + 2 * k - i - l) % 7
  const n = Math.floor((b + 11 * i + 22 * mm) / 451)
  const mois = Math.floor((i + mm - 7 * n + 114) / 31)
  const jour = ((i + mm - 7 * n + 114) % 31) + 1
  return { m: mois, j: jour }
}

/** n-ième lundi d'un mois (n = 1, 2…). */
function nLundi(a: number, m: number, n: number): number {
  const premier = new Date(Date.UTC(a, m - 1, 1)).getUTCDay()
  const decalage = (8 - premier) % 7
  return 1 + decalage + (n - 1) * 7
}

/** Lundi qui précède le 25 mai (Journée nationale des patriotes). */
function patriotes(a: number): number {
  const j24 = new Date(Date.UTC(a, 4, 24)).getUTCDay()
  return 24 - ((j24 + 6) % 7)
}

export function joursFeries(a: number): Set<string> {
  const p = paques(a)
  const dp = new Date(Date.UTC(a, p.m - 1, p.j))
  const vendrediSaint = new Date(dp.getTime() - 2 * 86400000)
  const lundiPaques = new Date(dp.getTime() + 86400000)
  const fmt = (d: Date) => iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
  return new Set([
    iso(a, 1, 1), // Jour de l'An
    fmt(vendrediSaint),
    fmt(lundiPaques),
    iso(a, 5, patriotes(a)),
    iso(a, 6, 24), // Fête nationale
    iso(a, 7, 1), // Fête du Canada
    iso(a, 9, nLundi(a, 9, 1)), // Fête du Travail
    iso(a, 10, nLundi(a, 10, 2)), // Action de grâce
    iso(a, 12, 25), // Noël
    ...FERMETURES_PONCTUELLES,
  ])
}
