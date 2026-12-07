import type { Metadata } from "next"
import { HeroAccueil } from "@/components/v2/hero-accueil"
import { AtoutsAccueil } from "@/components/v2/atouts-accueil"
import { EspacesSection } from "@/components/v2/espaces-section"
import { CarteSoinsSection } from "@/components/v2/carte-soins-section"
import { getTranslations } from "@/lib/i18n"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = getTranslations(params.lang as Locale)
  return metaPage(params.lang as Locale, "", { titre: t("accueil.metaTitre"), description: t("accueil.metaDescription") })
}

/**
 * Accueil — le plan d'ouverture, puis ce qui fait le studio et ses deux
 * offres, les trois espaces, la carte des soins. La bande urgence ferme la
 * page avant le pied de page.
 */
export default async function AccueilPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  return (
    <>
      <HeroAccueil lang={lang} />
      <AtoutsAccueil lang={lang} />
      <EspacesSection lang={lang} />
      <CarteSoinsSection lang={lang} />
    </>
  )
}
