import { Section, TitreSection } from "@/components/v2/section"
import { BlocOffres } from "@/components/v2/offres"
import { getTranslationList, getTranslationObjectList, getTranslations } from "@/lib/i18n"
import type { Locale } from "@/types"

interface Atout {
  num: string
  titre: string
  texte: string
}

/**
 * Juste sous le héros de l'accueil : ce qui fait le studio, en trois phrases,
 * puis les deux offres. Le bandeau final regroupe ce qu'un patient vérifie
 * avant d'appeler : sa couverture, sa langue, l'heure.
 */
export function AtoutsAccueil({ lang }: { lang: Locale }) {
  const t = getTranslations(lang)
  const atouts = getTranslationObjectList<Atout>(lang, "accueil.atouts.liste")
  const bandeau = getTranslationList(lang, "accueil.atouts.bandeau")

  return (
    <Section fond="ivoire">
      <p className="m-0 font-sans text-[13px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-muted-foreground">
        {t("accueil.atouts.surtitre")}
      </p>
      <TitreSection className="mt-3">{t("accueil.atouts.titre")}</TitreSection>

      <ol className="m-0 mt-10 grid list-none gap-8 p-0 md:grid-cols-3">
        {atouts.map((a) => (
          <li key={a.num} className="border-t border-foreground/20 pt-5">
            <span aria-hidden="true" className="font-display text-[22px] leading-none text-primary">
              {a.num}
            </span>
            <h3 className="mt-3 font-display text-[26px] font-semibold leading-[1.15]">{a.titre}</h3>
            <p className="mt-2 leading-relaxed text-foreground/80">{a.texte}</p>
          </li>
        ))}
      </ol>

      <div className="mt-14">
        <BlocOffres lang={lang} />
      </div>

      <ul className="m-0 mt-10 flex list-none flex-wrap gap-3 p-0">
        {bandeau.map((b) => (
          <li
            key={b}
            className="rounded-full border border-foreground/25 bg-white px-4 py-2 text-[15px] font-medium leading-tight"
          >
            {b}
          </li>
        ))}
      </ul>
    </Section>
  )
}
