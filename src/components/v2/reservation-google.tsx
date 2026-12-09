import { getTranslations } from "@/lib/i18n"
import type { Locale } from "@/types"

/* --------------------------------------------------------------------------
 * EN PAUSE (8 déc. 2026) : plus affichée sur le site. Toute prise de rendez-vous
 * passe par le formulaire en trois temps (demande-rendez-vous.tsx). Gardée pour
 * pouvoir la remettre au besoin.
 *
 * Réservation en ligne de la consultation gratuite (30 min).
 *
 * La page de réservation vit dans Google Agenda (compte direction@) : les
 * plages libres viennent directement de l'agenda du studio, et la réservation
 * crée l'événement et le courriel de confirmation. Rien ne transite par le site.
 * Les autres motifs (examen, nettoyage, urgence) passent par la demande avec
 * rappel, parce que leur durée et la couverture se valident au téléphone.
 * ----------------------------------------------------------------------- */

export const URL_RESERVATION_GOOGLE =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0x0Po4d20TBGp5_9yh0X_TME4RBFpD0H9ECMwVawluBbAPPIMx-CuZTt8K8FV1Zbwce__CerKX"

export function ReservationGoogle({ lang, id = "reserver" }: { lang: Locale; id?: string }) {
  const t = getTranslations(lang)

  return (
    <div id={id} className="scroll-mt-28">
      <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
        {t("reservation.titre")}
      </h2>
      <p className="mt-4 max-w-[68ch] text-foreground/85">{t("reservation.texte")}</p>
      <div className="mt-8 overflow-hidden rounded-sm border border-foreground/15 bg-white">
        <iframe
          src={`${URL_RESERVATION_GOOGLE}?gv=true`}
          title={t("reservation.titreCadre")}
          loading="lazy"
          className="block h-[720px] w-full border-0"
        />
      </div>
      <p className="mt-4 text-[15px] text-foreground/75">
        {t("reservation.noteAvant")}
        <a
          href={URL_RESERVATION_GOOGLE}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline-offset-2 hover:underline"
        >
          {t("reservation.lienNouvelleFenetre")}
        </a>
        {t("reservation.noteApres")}
      </p>
    </div>
  )
}
