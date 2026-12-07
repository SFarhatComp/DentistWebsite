import type { Metadata } from "next"
import Link from "next/link"
import { HeroPage } from "@/components/v2/hero-page"
import { Section, TitreSection } from "@/components/v2/section"
import { CartesNumerotees, type CarteNumerotee } from "@/components/v2/cartes-numerotees"
import { BandeCta } from "@/components/v2/bande-cta"
import { BlocOffres } from "@/components/v2/offres"
import { getTranslationObjectList, getTranslations } from "@/lib/i18n"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

interface Lien {
  nom: string
  slug: string
}

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = getTranslations(params.lang as Locale)
  return metaPage(params.lang as Locale, "/couronnes-protheses", {
    titre: t("couronnes.metaTitre"),
    description: t("couronnes.metaDescription"),
  })
}

/**
 * Page d'atterrissage des couronnes, ponts et prothèses : ce qui distingue le
 * studio ici, c'est le laboratoire sur place. La page mène vers les fiches de
 * service détaillées plutôt que de les répéter.
 */
export default async function CouronnesProthesesPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  const t = getTranslations(lang)

  const soins = getTranslationObjectList<CarteNumerotee>(lang, "couronnes.soins")
  const etapes = getTranslationObjectList<CarteNumerotee>(lang, "couronnes.etapes")
  const liens = getTranslationObjectList<Lien>(lang, "couronnes.liens")

  return (
    <>
      <HeroPage
        lang={lang}
        surtitre={t("couronnes.surtitre")}
        titre={t("couronnes.titre")}
        intro={t("couronnes.intro")}
        image="/v2/couronne.webp"
        alt={t("couronnes.alt")}
        cta={t("couronnes.cta")}
        hauteur={680}
      />

      <Section fond="ivoire">
        <TitreSection>{t("couronnes.soinsTitre")}</TitreSection>
        <CartesNumerotees cartes={soins} tete="etiquette" base={300} />
        <p className="mt-10 font-medium">{t("couronnes.liensTitre")}</p>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
          {liens.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/${lang}/services/${l.slug}`}
                className="inline-flex min-h-12 items-center text-primary underline-offset-4 hover:underline"
              >
                {l.nom} →
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <TitreSection>{t("couronnes.etapesTitre")}</TitreSection>
        <CartesNumerotees cartes={etapes} tete="chiffre" base={280} />
      </Section>

      <Section fond="prune">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div className="max-w-[62ch]">
            <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
              {t("couronnes.labTitre")}
            </h2>
            <p className="mt-5 text-[19px] leading-[1.6] text-white/85">{t("couronnes.labTexte")}</p>
          </div>
          <Link
            href={`/${lang}/laboratoire`}
            className="inline-flex min-h-12 items-center text-base font-medium text-primary-pale underline-offset-4 hover:underline"
          >
            {t("couronnes.labLien")}
          </Link>
        </div>
      </Section>

      <Section fond="ivoire">
        <TitreSection>{t("couronnes.offresTitre")}</TitreSection>
        <div className="mt-10">
          <BlocOffres lang={lang} />
        </div>
        <div className="mt-12 max-w-[62ch] border-t border-foreground/20 pt-5">
          <p className="m-0 font-display text-[24px] font-semibold">{t("couronnes.couvertureTitre")}</p>
          <p className="mt-2 leading-relaxed text-foreground/80">{t("couronnes.couvertureTexte")}</p>
        </div>
      </Section>

      <BandeCta lang={lang} titre={t("couronnes.bandeTitre")} />
    </>
  )
}
