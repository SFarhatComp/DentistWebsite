/**
 * La carte du studio.
 *
 * Elle se charge avec la page : quelqu'un qui cherche comment venir ne devrait
 * pas avoir un clic de plus à faire pour voir où c'est.
 *
 * Google dépose des témoins dès ce chargement. La mention sous la carte le dit
 * — c'est ce qu'exige la Loi 25, et elle compte davantage maintenant que la
 * carte s'affiche sans qu'on l'ait demandé.
 *
 * Le lien « Itinéraire » reste à côté : la carte intégrée montre l'endroit, lui
 * ouvre la navigation dans l'application de la personne.
 */
/** Identifiant Google (place ID) de la fiche officielle du Studio. */
export const FICHE_GOOGLE_ID = "ChIJEfgA87kZyUwRwwGvP4RCgbg"

export function CarteGoogle({
  note,
  itineraire,
  titreCadre,
  fiche,
}: {
  note: string
  itineraire: string
  titreCadre: string
  /** Libellé du lien vers la fiche Google officielle (avis, photos, heures). */
  fiche?: string
}) {
  const ADRESSE = "728 rue Fleury Est, Montréal, QC H2C 1P1"
  // Fiche Google officielle du Studio (validée le 8 décembre 2026) : l'itinéraire
  // et la carte pointent l'établissement, pas seulement l'adresse.
  const lienMaps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("Studio Dentaire De Facto, " + ADRESSE)}&destination_place_id=${FICHE_GOOGLE_ID}`
  const lienFiche = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Studio Dentaire De Facto")}&query_place_id=${FICHE_GOOGLE_ID}`
  const lienCadre = `https://www.google.com/maps?q=${encodeURIComponent("Studio Dentaire De Facto, " + ADRESSE)}&z=16&output=embed`

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-plum">
        <iframe
          src={lienCadre}
          title={titreCadre}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="m-0 max-w-[52ch] text-[15px] text-foreground/70">{note}</p>
        <a
          href={lienMaps}
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap font-medium text-primary underline-offset-4 hover:underline"
        >
          {itineraire} →
        </a>
        {fiche && (
          <a
            href={lienFiche}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap font-medium text-primary underline-offset-4 hover:underline"
          >
            {fiche} →
          </a>
        )}
      </div>
    </div>
  )
}
