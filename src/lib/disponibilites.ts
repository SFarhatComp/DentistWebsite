/* --------------------------------------------------------------------------
 * Calcul des plages libres du studio.
 *
 * Les fenêtres offertes en ligne sont définies dans lib/plages-en-ligne.ts
 * (ou dans un agenda Google dédié, voir ce fichier). Ici, on les découpe en
 * créneaux de la durée du motif, puis on retire ce qui chevauche un
 * rendez-vous déjà inscrit.
 *
 * Tout est calculé en heure de Montréal. L'agenda Google de la direction a UTC
 * comme fuseau par défaut alors que ses événements portent America/Toronto :
 * s'en remettre au fuseau du calendrier décalerait les plages de quatre à cinq
 * heures selon la saison.
 * ----------------------------------------------------------------------- */

import {
  DELAI_MINIMAL_HEURES,
  HORIZON_JOURS,
  PAS_MINUTES,
  PLAGES_PAR_JOUR,
  joursFeries,
} from "@/lib/plages-en-ligne"

export const FUSEAU = "America/Toronto"

/**
 * Durée d'un rendez-vous, en minutes, selon le motif déclaré.
 *
 * Ces durées doivent correspondre au tableau publié sur la page rendez-vous :
 * c'est la même promesse, faite deux fois. Si la plage réservée est plus
 * courte que la durée annoncée, la journée du studio ne tombe plus juste.
 */
export const DUREES: Record<string, number> = {
  examen: 60,
  "examen-nettoyage": 90,
  nettoyage: 60,
  urgence: 30,
  consultation: 30,
  prothese: 60,
  reparation: 45,
  autre: 45,
}

export interface Plage {
  /** Début, en ISO 8601 (UTC). */
  debut: string
  fin: string
  /** Libellé lisible, déjà en heure de Montréal. */
  libelle: string
}

export interface Intervalle {
  start: string
  end: string
}

/** Décalage de Montréal par rapport à UTC, en minutes, à une date donnée. */
function decalageMinutes(d: Date): number {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSEAU,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]))
  const local = Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour === "24" ? "0" : p.hour),
    Number(p.minute),
    Number(p.second)
  )
  return (local - d.getTime()) / 60000
}

/** Construit un instant à partir d'une heure locale de Montréal. */
function instantMontreal(annee: number, mois: number, jour: number, heure: number, minute: number): Date {
  // Première approximation en UTC, puis correction par le décalage réel —
  // deux passes suffisent, y compris les jours de changement d'heure.
  let d = new Date(Date.UTC(annee, mois, jour, heure, minute))
  for (let i = 0; i < 2; i++) {
    const dec = decalageMinutes(d)
    d = new Date(Date.UTC(annee, mois, jour, heure, minute) - dec * 60000)
  }
  return d
}

/** Jour de la semaine à Montréal (0 = dimanche). */
function jourSemaineMontreal(d: Date): number {
  const nom = new Intl.DateTimeFormat("en-US", { timeZone: FUSEAU, weekday: "short" }).format(d)
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(nom)
}

/** Date locale de Montréal, « AAAA-MM-JJ ». */
export function dateMontreal(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" }).format(d)
}

export function libelle(d: Date): string {
  return new Intl.DateTimeFormat("fr-CA", {
    timeZone: FUSEAU,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d)
}

function hm(s: string): [number, number] {
  const [h, m] = s.split(":").map(Number)
  return [h || 0, m || 0]
}

/**
 * Fenêtres offertes, en instants absolus, à partir du tableau de
 * lib/plages-en-ligne.ts. Les jours fériés sont retirés.
 */
export function fenetresDuTableau(jours = HORIZON_JOURS): Intervalle[] {
  const out: Intervalle[] = []
  const maintenant = Date.now()
  for (let i = 0; i <= jours; i++) {
    const repere = new Date(maintenant + i * 86400000)
    const date = dateMontreal(repere)
    const [A, M, J] = date.split("-").map(Number)
    if (joursFeries(A).has(date)) continue
    for (const f of PLAGES_PAR_JOUR[jourSemaineMontreal(repere)] ?? []) {
      const [h1, m1] = hm(f.debut)
      const [h2, m2] = hm(f.fin)
      out.push({
        start: instantMontreal(A, M - 1, J, h1, m1).toISOString(),
        end: instantMontreal(A, M - 1, J, h2, m2).toISOString(),
      })
    }
  }
  return out
}

/** Retire les jours fériés de fenêtres venues d'un agenda. */
export function sansFeries(fenetres: Intervalle[]): Intervalle[] {
  return fenetres.filter((f) => {
    const date = dateMontreal(new Date(f.start))
    return !joursFeries(Number(date.slice(0, 4))).has(date)
  })
}

/**
 * Découpe les fenêtres en créneaux de `duree` minutes, puis retire ceux qui
 * chevauchent une occupation ou qui tombent avant le délai minimal.
 *
 * Les créneaux partent de l'heure pleine ou de la demie, même si une fenêtre
 * de l'agenda commence à 12 h 10 : on arrondit au pas suivant.
 *
 * `occupees` vient de l'API FreeBusy : des intervalles, sans détail — on n'a
 * besoin de rien d'autre, et surtout pas du contenu des rendez-vous.
 */
export function plagesLibres(fenetres: Intervalle[], occupees: Intervalle[], duree: number, pas = PAS_MINUTES): Plage[] {
  const occ = occupees.map((o) => ({ d: new Date(o.start).getTime(), f: new Date(o.end).getTime() }))
  const limite = Date.now() + DELAI_MINIMAL_HEURES * 3600000
  const horizon = Date.now() + (HORIZON_JOURS + 1) * 86400000
  const pasMs = pas * 60000
  const vus = new Set<number>()
  const out: Plage[] = []

  for (const f of fenetres) {
    const ouverture = new Date(f.start).getTime()
    const fermeture = new Date(f.end).getTime()
    // Arrondi au pas suivant (les décalages de Montréal sont des heures pleines).
    const premier = Math.ceil(ouverture / pasMs) * pasMs
    for (let t = premier; t + duree * 60000 <= fermeture; t += pasMs) {
      if (t < limite || t > horizon || vus.has(t)) continue
      const fin = t + duree * 60000
      if (occ.some((o) => t < o.f && fin > o.d)) continue
      vus.add(t)
      out.push({ debut: new Date(t).toISOString(), fin: new Date(fin).toISOString(), libelle: libelle(new Date(t)) })
    }
  }
  return out.sort((a, b) => a.debut.localeCompare(b.debut))
}

/** Vrai si [debut, fin[ tombe dans une fenêtre offerte. */
export function dansUneFenetre(fenetres: Intervalle[], debut: Date, fin: Date): boolean {
  return fenetres.some((f) => new Date(f.start).getTime() <= debut.getTime() && fin.getTime() <= new Date(f.end).getTime())
}
