import type { NetlifyPayload } from "@/lib/email-templates"
import { dansUneFenetre, fenetresDuTableau, libelle, sansFeries } from "@/lib/disponibilites"
import { agendaDemandes, agendaPlages, fenetresAgenda, inscrireDemande, periodesOccupees } from "@/lib/google-calendar"

/* --------------------------------------------------------------------------
 * Transforme une demande de rendez-vous reçue en événement « [À SAISIR] »
 * dans l'agenda des demandes. Le créneau est ainsi bloqué aussitôt pour les
 * visiteurs suivants, en attendant la confirmation téléphonique et la saisie
 * dans Dentitek.
 *
 * Le créneau vient du navigateur : il est revalidé ici. S'il a été pris entre
 * l'affichage et l'envoi, ou s'il sort des plages offertes, l'événement est
 * quand même créé — la demande ne doit pas se perdre — mais son titre le
 * signale ([CONFLIT] ou [HORS PLAGE]).
 * ----------------------------------------------------------------------- */

const MAX_DUREE_MIN = 180
const MAX_AVANCE_JOURS = 60

function g(d: NetlifyPayload["data"], k: string, max = 200): string {
  const v = d[k]
  const s = Array.isArray(v) ? v.join(", ") : v ?? ""
  // Une ligne par champ, sans caractères de contrôle, longueur bornée.
  return s.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ").trim().slice(0, max)
}

export async function inscrireDansAgenda(payload: NetlifyPayload & { id?: string }): Promise<void> {
  if (!agendaDemandes()) return
  const d = payload.data

  const debut = new Date(g(d, "creneau", 40))
  const fin = new Date(g(d, "creneauFin", 40))
  const duree = (fin.getTime() - debut.getTime()) / 60000
  if (
    Number.isNaN(debut.getTime()) ||
    Number.isNaN(fin.getTime()) ||
    duree <= 0 ||
    duree > MAX_DUREE_MIN ||
    debut.getTime() < Date.now() - 3600000 ||
    debut.getTime() > Date.now() + MAX_AVANCE_JOURS * 86400000
  ) {
    console.warn("[agenda] créneau invalide, demande non inscrite :", g(d, "creneau", 40))
    return
  }

  const etiquettes: string[] = []
  try {
    const occ = await periodesOccupees(debut, fin)
    if (occ.some((o) => debut < new Date(o.end) && fin > new Date(o.start))) etiquettes.push("[CONFLIT]")
    const fen = agendaPlages()
      ? sansFeries(await fenetresAgenda(new Date(debut.getTime() - 86400000), new Date(fin.getTime() + 86400000)))
      : fenetresDuTableau(MAX_AVANCE_JOURS)
    if (!dansUneFenetre(fen, debut, fin)) etiquettes.push("[HORS PLAGE]")
  } catch (e) {
    console.error("[agenda] revalidation impossible :", e)
    etiquettes.push("[À VÉRIFIER]")
  }

  const nom = g(d, "nom", 80) || "Sans nom"
  const motif = g(d, "motif", 80)
  const lignes = [
    `Demande reçue par le site studiodefacto.ca — à confirmer par téléphone, puis à saisir dans Dentitek.`,
    ``,
    `Créneau demandé : ${libelle(debut)}`,
    `Nom : ${nom}`,
    `Téléphone : ${g(d, "telephone", 40)}`,
    `Courriel : ${g(d, "courriel", 120) || "—"}`,
    `Motif : ${motif}`,
    `Première visite : ${g(d, "premiereVisite", 20)}`,
    `Couverture : ${g(d, "couverture", 80)}`,
    `Douleur : ${g(d, "douleur", 40)}`,
    `Langue : ${g(d, "lang", 5)}`,
    `Précisions : ${g(d, "precisions", 400) || "—"}`,
  ]

  const r = await inscrireDemande({
    cle: payload.id,
    titre: `${etiquettes.join(" ")}${etiquettes.length ? " " : ""}[À SAISIR] ${nom} — ${motif}`.slice(0, 200),
    description: lignes.join("\n"),
    debut,
    fin,
  })
  console.log(`[agenda] demande ${r === "cree" ? "inscrite" : "déjà inscrite"} ${etiquettes.join(" ")}`)
}
