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
import { occupationsEthos } from "@/lib/agenda-ethos"
import { agendaPlages, fenetresAgenda, lireCreds, periodesOccupees } from "@/lib/google-calendar"
import { HORIZON_JOURS } from "@/lib/plages-en-ligne"

/* --------------------------------------------------------------------------
 * Plages proposables pour une demande de rendez-vous.
 *
 *   source: "agenda"   les plages tiennent compte de l'agenda réel ;
 *   source: "horaires" Ethos n'a pas répondu, on retombe sur les fenêtres du
 *                      tableau seules.
 *
 * Les plages prises viennent de l'agenda d'Ethos (lib/agenda-ethos.ts) et,
 * s'il est configuré, de Google Agenda (lib/google-calendar.ts). Aucun détail
 * de rendez-vous ne sort d'ici.
 *
 * Mise en cache 10 s au CDN de Netlify, par motif : protège Ethos si la page
 * est martelée. Avec ?verif=…, rien n'est mis en cache : le formulaire s'en
 * sert pour revérifier la plage juste avant l'envoi.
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

  try {
    occupees = await occupationsEthos()
    source = "agenda"
  } catch (e) {
    console.error("[disponibilites] agenda d'Ethos illisible :", e)
    motifRepli = "ethos-illisible"
  }

  if (lireCreds()) {
    try {
      const [occ, fen] = await Promise.all([
        periodesOccupees(debut, fin),
        agendaPlages() ? fenetresAgenda(debut, fin).then(sansFeries) : Promise.resolve(null),
      ])
      occupees = [...occupees, ...occ]
      if (fen) fenetres = fen
    } catch (e) {
      // On n'expose pas le détail au visiteur, mais on le journalise : un agenda
      // non partagé avec le compte de service est silencieux autrement.
      console.error("[disponibilites] agenda illisible :", e)
      motifRepli = motifRepli ?? "agenda-illisible"
    }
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
        "Netlify-CDN-Cache-Control": url.searchParams.has("verif") ? "no-store" : "public, s-maxage=10",
        "Netlify-Vary": "query=motif|verif",
        "X-Robots-Tag": "noindex",
      },
    }
  )
}
