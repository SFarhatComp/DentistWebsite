import type { Metadata } from "next"
import { HeroPage } from "@/components/v2/hero-page"
import { Section, TitreSection } from "@/components/v2/section"
import { CartesNumerotees, type CarteNumerotee } from "@/components/v2/cartes-numerotees"
import { BandeCta } from "@/components/v2/bande-cta"
import Link from "next/link"
import { BlocOffres } from "@/components/v2/offres"
import { getTranslationList, getTranslationObjectList, getTranslations } from "@/lib/i18n"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

interface Bloc {
  titre: string
  texte: string
}

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = getTranslations(params.lang as Locale)
  return metaPage(params.lang as Locale, "/consultations", {
    titre: t("consultations.metaTitre"),
    description: t("consultations.metaDescription"),
  })
}

/**
 * Page d'atterrissage de la consultation gratuite (publicités, fiche Google).
 * Elle dit d'abord ce qui est compris et ce qui ne l'est pas : une offre
 * gratuite qui cache ses limites attire des demandes qu'on devra décevoir.
 */
export default async function ConsultationsPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  const t = getTranslations(lang)

  const projets = getTranslationObjectList<CarteNumerotee>(lang, "consultations.projets")
  const etapes = getTranslationObjectList<CarteNumerotee>(lang, "consultations.etapes")
  const savoir = getTranslationObjectList<Bloc>(lang, "consultations.savoir")
  // La consultation se réserve comme tout rendez-vous : motif prérempli.
  const motifConsultation = getTranslationList(lang, "rdv.motifs")[3] ?? ""
  const lienRdv = `/${lang}/rendez-vous?motif=${encodeURIComponent(motifConsultation)}`

  return (
    <>
      <HeroPage
        lang={lang}
        surtitre={t("consultations.surtitre")}
        titre={t("consultations.titre")}
        intro={t("consultations.intro")}
        image="/v2/bureau.webp"
        alt={t("consultations.alt")}
        cta={t("consultations.cta")}
        ctaHref={lienRdv}
        hauteur={680}
      />

      <Section fond="ivoire">
        <TitreSection>{t("consultations.projetsTitre")}</TitreSection>
        <CartesNumerotees cartes={projets} tete="etiquette" base={300} />
      </Section>

      <Section>
        <TitreSection>{t("consultations.etapesTitre")}</TitreSection>
        <CartesNumerotees cartes={etapes} tete="chiffre" base={280} />
      </Section>

      <Section fond="ivoire">
        <div id="reserver" className="scroll-mt-28">
          <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
            {t("reservation.titre")}
          </h2>
          <p className="mt-4 max-w-[68ch] text-foreground/85">{t("reservation.texte")}</p>
          <Link
            href={lienRdv}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-[26px] text-base font-medium text-primary-foreground no-underline transition-colors hover:bg-primary-hover"
          >
            {t("reservation.bouton")}
          </Link>
        </div>
      </Section>

      <Section>
        <TitreSection>{t("consultations.offresTitre")}</TitreSection>
        <div className="mt-10">
          <BlocOffres lang={lang} sansLien="consultations" />
        </div>
      </Section>

      <Section fond="ivoire">
        <TitreSection>{t("consultations.savoirTitre")}</TitreSection>
        <dl className="m-0 mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {savoir.map((b) => (
            <div key={b.titre} className="border-t border-foreground/20 pt-5">
              <dt className="font-display text-[24px] font-semibold leading-[1.2]">{b.titre}</dt>
              <dd className="m-0 mt-2 leading-relaxed text-foreground/80">{b.texte}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <BandeCta lang={lang} titre={t("consultations.bandeTitre")} />
    </>
  )
}
