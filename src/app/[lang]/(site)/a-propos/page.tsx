import type { Metadata } from "next"
import { avecLogo } from "@/components/v2/logo"
import { HeroPage } from "@/components/v2/hero-page"
import { BandeCta } from "@/components/v2/bande-cta"
import { PiecesSection } from "@/components/v2/pieces-section"
import { getTranslationObjectList, getTranslations } from "@/lib/i18n"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

interface Bloc {
  titre: string
  texte: string
}

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = getTranslations(params.lang as Locale)
  return metaPage(params.lang as Locale, "/a-propos", { titre: t("apropos.metaTitre"), description: t("apropos.metaDescription") })
}

export default async function AProposPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  const t = getTranslations(lang)

  // Le premier bloc tient toute la largeur et porte un filet plein ; les
  // suivants se partagent la ligne sous un filet effacé. C'est ce contraste de
  // filets, et non une différence de taille, qui met le dentiste en avant.
  const [dentiste, ...secondaires] = getTranslationObjectList<Bloc>(lang, "apropos.blocs")

  return (
    <>
      <HeroPage
        lang={lang}
        surtitre={t("apropos.surtitre")}
        titre={t("apropos.titre")}
        intro={t("apropos.intro")}
        image="/v2/facade-proche.webp"
        alt={t("apropos.altHero")}
        hauteur={680}
      />

      <PiecesSection lang={lang} />

      <section className="bg-background">
        <div className="mx-auto flex max-w-page flex-wrap gap-x-16 gap-y-12 px-[clamp(16px,5vw,56px)] py-24">
          {/* Titre à gauche, texte à droite : la ligne entière est occupée. L'ancre
              sert d'adresse au dentiste dans les données structurées. */}
          <div
            id="dr-bader-ramdani"
            className="grid flex-[1_1_100%] scroll-mt-28 gap-x-16 gap-y-4 border-t border-foreground pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
          >
            <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
              {dentiste.titre}
            </h2>
            <p className="m-0 text-[clamp(17px,1.5vw,20px)] leading-[1.55] text-foreground/85">
              {avecLogo(dentiste.texte)}
            </p>
          </div>

          {secondaires.map((b) => (
            <div key={b.titre} className="flex-[1_1_280px] border-t border-foreground/15 pt-6">
              <h2 className="m-0 font-display text-[27px] font-semibold leading-[1.2]">{b.titre}</h2>
              <p className="mt-3 text-foreground/85">{avecLogo(b.texte)}</p>
            </div>
          ))}
        </div>
      </section>

      <BandeCta lang={lang} titre={t("apropos.ctaTitre")} />

    </>
  )
}
