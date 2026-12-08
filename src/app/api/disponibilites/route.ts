import { NextResponse } from "next/server"
import {
  DUREES,
  FUSEAU,
  dateMontreal,
  fenetresDuTableau,
  plagesLibres,
  sansFeries,
  type Intervalle,
  type Plage,
} from "@/lib/disponibilites"
import { agendaPlages, fenetresAgenda, lireCreds, periodesOccupees } from "@/lib/google-calendar"
import { HORIZON_JOURS } from "@/lib/plages-en-ligne"

/* --------------------------------------------------------------------------
 * Plages proposables pour une demande de rendez-vous.
 *
 *   source: "agenda"   les plages tiennent compte de l'agenda réel ;
 *   source: "horaires" l'agenda n'est pas configuré ou n'a pas répondu, on
 *                      retombe sur les fenêtres du tableau seules.
 *
 * Aucun détail d'événement ne sort d'ici : voir lib/google-calendar.ts.
 *
 * Mise en cache 60 s au CDN de Netlify, par motif : protège le quota de
 * l'API Google si la page est très visitée ou martelée. Un créneau pris
 * entre-temps est de toute façon revérifié à la réception de la demande.
 * ----------------------------------------------------------------------- */

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const url = new URL(req.url)
  // Liste blanche : toute valeur inconnue retombe sur « autre ».
  const brut = (url.searchParams.get("motif") || "autre").toLowerCase().slice(0, 40)
  const motif = Object.hasOwn(DUREES, brut) ? brut : "autre"
  const duree = DUREES[motif]

  const debut = new Date()
  const fin = new Date(Date.now() + (HORIZON_JOURS + 1) * 86400000)

  let fenetres: Intervalle[] = fenetresDuTableau()
  let occupees: Intervalle[] = []
  let source: "agenda" | "horaires" = "horaires"
  let motifRepli: string | undefined

  if (lireCreds()) {
    try {
      const [occ, fen] = await Promise.all([
        periodesOccupees(debut, fin),
        agendaPlages() ? fenetresAgenda(debut, fin).then(sansFeries) : Promise.resolve(null),
      ])
      occupees = occ
      if (fen) fenetres = fen
      source = "agenda"
    } catch (e) {
      // On n'expose pas le détail au visiteur, mais on le journalise : un agenda
      // non partagé avec le compte de service est silencieux autrement.
      console.error("[disponibilites] agenda illisible :", e)
      motifRepli = "agenda-illisible"
    }
  } else {
    motifRepli = "non-configure"
  }

  const plages: Plage[] = plagesLibres(fenetres, occupees, duree)

  // Regroupées par jour : c'est ainsi que l'interface les affiche.
  const parJour = new Map<string, Plage[]>()
  for (const p of plages) {
    const cle = dateMontreal(new Date(p.debut))
    const liste = parJour.get(cle) ?? []
    liste.push(p)
    parJour.set(cle, liste)
  }

  return NextResponse.json(
    {
      source,
      motifRepli,
      motif,
      duree,
      fuseau: FUSEAU,
      jours: [...parJour.entries()].map(([date, creneaux]) => ({ date, creneaux })),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Netlify-CDN-Cache-Control": "public, s-maxage=60, stale-while-revalidate=60",
        "Netlify-Vary": "query=motif",
        "X-Robots-Tag": "noindex",
      },
    }
  )
}
