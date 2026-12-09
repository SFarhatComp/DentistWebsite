import type { Metadata } from "next"
import { HeroPage } from "@/components/v2/hero-page"
import { DemandeRendezVous } from "@/components/v2/demande-rendez-vous"
import { getTranslationList, getTranslations } from "@/lib/i18n"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = getTranslations(params.lang as Locale)
  return metaPage(params.lang as Locale, "/rendez-vous", { titre: t("rdv.metaTitre"), description: t("rdv.metaDescription") })
}

/**
 * Une seule façon de prendre rendez-vous : motif, date et heure, coordonnées.
 * La réservation par Google Agenda est en pause (voir reservation-google.tsx).
 */
export default async function RendezVousPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  const t = getTranslations(lang)
  const heures = getTranslationList(lang, "rdv.heures")

  return (
    <>
      <HeroPage lang={lang} surtitre={t("rdv.surtitre")} titre={t("rdv.titre")} hauteur={600} />

      <section className="bg-background">
        <div className="mx-auto flex max-w-page flex-wrap items-start gap-[72px] px-[clamp(16px,5vw,56px)] py-24">
          <div className="min-w-0 flex-[1.4_1_520px]">
            <p className="m-0 max-w-[68ch] text-[clamp(17px,1.5vw,20px)] leading-[1.55] text-foreground/85">{t("rdv.intro")}</p>
            <div className="mt-12">
              <DemandeRendezVous lang={lang} />
            </div>
          </div>

          <aside className="flex min-w-0 flex-[0.6_1_260px] flex-col gap-6 text-[15px] text-foreground/80">
            <div className="border-t border-foreground/15 pt-6">
              <p className="m-0 font-display text-[22px] font-semibold leading-[1.2] text-foreground">{t("rdv.telephoneTitre")}</p>
              <p className="mt-2">{t("rdv.telephoneTexte")}</p>
              <a
                href="tel:+15148637805"
                className="mt-4 inline-flex min-h-12 items-center justify-center rounded-sm px-[26px] text-base font-medium text-foreground no-underline shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.35)] transition-colors hover:bg-foreground/5"
              >
                514 863-7805
              </a>
            </div>
            <div className="border-t border-foreground/15 pt-6">
              <p className="m-0">{t("rdv.adresse")}</p>
              {heures.map((h) => (
                <span key={h} className="mt-1 block">
                  {h}
                </span>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
