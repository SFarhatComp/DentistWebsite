import type { Metadata } from "next"
import { HeroPage } from "@/components/v2/hero-page"
import { Section } from "@/components/v2/section"
import { QuestionnaireSante } from "@/components/v2/questionnaire-sante"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

const TXT = {
  fr: {
    titreMeta: "Questionnaire de santé — Studio Dentaire [de facto]",
    surtitre: "[ Avant votre visite ]",
    titre: "Questionnaire de santé",
    intro:
      "Cinq minutes avant votre rendez-vous, pour que le dentiste connaisse votre santé avant de vous voir. Vos réponses vont directement au Studio, sur notre serveur à la clinique, et sont revues avec vous sur place.",
  },
  en: {
    titreMeta: "Health questionnaire — Studio Dentaire [de facto]",
    surtitre: "[ Before your visit ]",
    titre: "Health questionnaire",
    intro:
      "Five minutes before your appointment, so the dentist knows your health before seeing you. Your answers go directly to the Studio, on our server at the clinic, and are reviewed with you at the visit.",
  },
} as const

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = TXT[params.lang === "en" ? "en" : "fr"]
  /* Page de service pour les patients : pas d'indexation. */
  return metaPage(params.lang as Locale, "/questionnaire", { titre: t.titreMeta, indexable: false })
}

export default async function QuestionnairePage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  const t = TXT[lang === "en" ? "en" : "fr"]
  return (
    <>
      <HeroPage lang={lang} surtitre={t.surtitre} titre={t.titre} intro={t.intro} hauteur={520} />
      <Section>
        <div className="mx-auto max-w-[820px]">
          <QuestionnaireSante lang={lang} />
        </div>
      </Section>
    </>
  )
}
