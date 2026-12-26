import type { Intervalle } from "@/lib/disponibilites"

/* --------------------------------------------------------------------------
 * Agenda d'Ethos (centre.studiodefacto.ca) : la source des plages prises.
 *
 * Une demande de rendez-vous envoyée par le site devient aussitôt un
 * rendez-vous « À confirmer » dans Ethos. Ethos publie seulement le début et
 * la fin des périodes occupées : ni nom, ni motif, ni note.
 * ----------------------------------------------------------------------- */

const ADRESSE = process.env.ETHOS_OCCUPATIONS_URL || "https://centre.studiodefacto.ca/hooks/occupations"

/* Dernière lecture réussie : si Ethos ne répond pas, on garde les plages
   connues comme prises plutôt que de tout rouvrir. */
let derniere: { t: number; occupe: Intervalle[] } | null = null
const GARDE_MS = 24 * 3600000

export async function occupationsEthos(): Promise<Intervalle[]> {
  try {
    const r = await fetch(ADRESSE, { cache: "no-store", signal: AbortSignal.timeout(6000) })
    if (!r.ok) throw new Error(`Ethos a répondu ${r.status}`)
    const j = (await r.json()) as { ok?: boolean; occupe?: Intervalle[] }
    if (!j.ok || !Array.isArray(j.occupe)) throw new Error("réponse d'Ethos inattendue")
    const occupe = j.occupe.filter((o) => !Number.isNaN(Date.parse(o?.start)) && !Number.isNaN(Date.parse(o?.end)))
    derniere = { t: Date.now(), occupe }
    return occupe
  } catch (e) {
    if (derniere && Date.now() - derniere.t < GARDE_MS) {
      console.warn("[agenda-ethos] illisible, dernière lecture utilisée :", e)
      return derniere.occupe
    }
    throw e
  }
}
