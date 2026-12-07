import Link from "next/link"
import { getTranslationList, getTranslations } from "@/lib/i18n"
import type { Locale } from "@/types"

/**
 * Les deux offres du studio, côte à côte : la consultation gratuite de
 * 30 minutes et la première visite complète au prix de la maison.
 *
 * Chaque carte dit ce qui est compris et ce qui ne l'est pas : un prix annoncé
 * sans son contenu laisserait le patient deviner.
 *
 * `detail` déplie le contenu de la première visite (page Première visite) ;
 * `sansLien` retire le lien qui mènerait vers la page où l'on se trouve déjà.
 */
export function BlocOffres({
  lang,
  detail = false,
  sansLien,
}: {
  lang: Locale
  detail?: boolean
  sansLien?: "consultations" | "premiere-visite"
}) {
  const t = getTranslations(lang)
  const comprend = getTranslationList(lang, "offres.comprend")
  const lien =
    "mt-6 inline-flex min-h-12 items-center text-base font-medium no-underline underline-offset-4 hover:underline"

  return (
    <div className="flex flex-wrap gap-6">
      <article className="flex flex-[1_1_340px] flex-col rounded-sm bg-foreground p-9 text-white">
        <p className="m-0 font-sans text-[13px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-lavender">
          {t("offres.surtitre")}
        </p>
        <h3 className="mt-3 font-display text-[clamp(28px,3.2vw,38px)] font-semibold leading-[1.1]">
          {t("offres.consultTitre")}
        </h3>
        <p className="mt-4 leading-relaxed text-white/90">{t("offres.consultTexte")}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-white/75">{t("offres.consultInclus")}</p>
        {sansLien !== "consultations" && (
          <Link href={`/${lang}/consultations`} className={`${lien} mt-auto pt-6 text-primary-pale`}>
            {t("offres.consultLien")} →
          </Link>
        )}
      </article>

      <article className="flex flex-[1_1_340px] flex-col rounded-sm border border-foreground/15 bg-white p-9">
        <p className="m-0 font-sans text-[13px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-muted-foreground">
          {t("offres.surtitre")}
        </p>
        <h3 className="mt-3 font-display text-[clamp(28px,3.2vw,38px)] font-semibold leading-[1.1]">
          {t("offres.titre")}
        </h3>
        <p className="mt-4 leading-relaxed text-foreground/85">{t("offres.intro")}</p>
        {detail && (
          <>
            <p className="mt-5 font-sans text-[13px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {t("offres.comprendTitre")}
            </p>
            <ul className="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
              {comprend.map((x) => (
                <li key={x} className="flex gap-2.5 leading-relaxed text-foreground/85">
                  <span aria-hidden="true" className="shrink-0 text-primary">
                    —
                  </span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-4 font-medium">{t("offres.panoramique")}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">{t("offres.note")}</p>
        {sansLien !== "premiere-visite" && (
          <Link href={`/${lang}/premiere-visite`} className={`${lien} mt-auto pt-6 text-primary`}>
            {t("offres.visiteLien")} →
          </Link>
        )}
      </article>
    </div>
  )
}
