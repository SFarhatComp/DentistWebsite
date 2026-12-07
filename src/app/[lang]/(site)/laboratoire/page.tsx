import type { Metadata } from "next"
import { avecLogo } from "@/components/v2/logo"
import { GrilleFilets, CaseFilets } from "@/components/v2/grille-filets"
import { BandeCta } from "@/components/v2/bande-cta"
import * as Ic from "@/components/v2/icones"
import { getTranslationList, getTranslationObjectList, getTranslations } from "@/lib/i18n"
import { metaPage } from "@/lib/metadonnees"
import type { Locale } from "@/types"

interface Change {
  titre: string
  texte: string
}
interface Item {
  texte: string
  sous?: string[]
}
interface Famille {
  famille: string
  items: Item[]
}
interface Equip {
  role: string
  nom: string
}
interface Photo {
  num: string
  texte: string
}

/** Les sept pièces annoncées dans le héros, dans l'ordre de la maquette. */
const PIECES = [Ic.Icone21, Ic.Icone19, Ic.Icone20, Ic.Icone41, Ic.Icone42, Ic.Icone22, Ic.Icone23]
/** Les cinq postes de l'atelier. */
const EQUIP = [Ic.Icone43, Ic.Icone44, Ic.Icone45, Ic.Icone46, Ic.Icone47]
const PHOTOS = ["/v2/conception.webp", "/v2/impression-3d.webp", "/v2/atelier.webp"]

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params
  const t = getTranslations(params.lang as Locale)
  return metaPage(params.lang as Locale, "/laboratoire", { titre: t("atelier.metaTitre"), description: t("atelier.metaDescription") })
}

export default async function AtelierPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params
  const lang = params.lang as Locale
  const t = getTranslations(lang)

  const pieces = getTranslationList(lang, "atelier.pieces")
  const change = getTranslationObjectList<Change>(lang, "atelier.change")
  const fabrique = getTranslationObjectList<Famille>(lang, "atelier.fabrique")
  const equipement = getTranslationObjectList<Equip>(lang, "atelier.equipement")
  const photos = getTranslationObjectList<Photo>(lang, "atelier.photos")

  return (
    <>
      {/* Héros propre à cette page : il porte la grille des sept pièces et une
          photo légendée, que le héros commun ne sait pas rendre. */}
      <section className="relative flex min-h-[680px] flex-col overflow-hidden bg-hero text-white">
        <div className="relative mx-auto mb-0 mt-auto grid w-full max-w-page items-center gap-x-16 gap-y-12 px-[clamp(16px,5vw,56px)] pb-[72px] pt-[150px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-surface-alt">
              {t("atelier.surtitre")}
            </p>
            <h1 className="mt-4 max-w-[20ch] font-display text-[clamp(38px,5.6vw,68px)] font-semibold leading-[1.02]">
              {t("atelier.titre")}
            </h1>
            <p className="mt-6 max-w-[58ch] text-[clamp(17px,1.5vw,20px)] leading-[1.55] text-white/[0.88]">
              {t("atelier.intro")}
            </p>

            <ul className="mt-9 grid max-w-[640px] list-none grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-x-3 gap-y-4 p-0">
              {pieces.map((nom, i) => {
                const Icone = PIECES[i]
                return (
                  <li key={nom} className="flex flex-col items-center gap-2 text-center">
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-lavender/60 text-surface-alt">
                      {Icone ? <Icone /> : null}
                    </span>
                    <span className="text-[13px] leading-[1.3] text-white/[0.88]">{nom}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          <figure className="relative m-0 mb-4 mr-4 w-[calc(100%-1rem)] max-w-[520px] justify-self-start lg:justify-self-end">
            <span
              aria-hidden="true"
              className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2px] border border-primary"
            />
            <div className="relative rounded-[2px] bg-plum-mid p-3 shadow-[inset_0_0_0_1px_hsl(var(--lavender)/0.55),0_24px_48px_rgba(0,0,0,0.35)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/v2/planification.webp"
                alt={t("atelier.altHero")}
                className="block aspect-[4/5] w-full object-cover shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
              />
            </div>
            <figcaption className="mt-7 text-sm text-white/80">{t("atelier.legendeHero")}</figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-page px-[clamp(16px,5vw,56px)] py-24">
          <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
            {t("atelier.changeTitre")}
          </h2>
          <p className="mt-4 max-w-[68ch] text-[clamp(17px,1.5vw,20px)] leading-[1.55] text-foreground/85">
            {t("atelier.changeIntro")}
          </p>
          <GrilleFilets className="mt-10">
            {change.map((c) => (
              <CaseFilets key={c.titre} base={300} className="p-9">
                <h3 className="m-0 font-display text-[27px] font-semibold leading-[1.2]">{c.titre}</h3>
                <p className="mt-3 text-foreground/85">{c.texte}</p>
              </CaseFilets>
            ))}
          </GrilleFilets>
        </div>
      </section>

      {/* Ce qu'on fabrique : titre et intro à gauche, les familles en colonnes
          à droite, pour occuper toute la largeur au lieu d'une seule colonne. */}
      <section className="bg-background">
        <div className="mx-auto grid max-w-page gap-x-16 gap-y-10 px-[clamp(16px,5vw,56px)] py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
              {t("atelier.fabriqueTitre")}
            </h2>
            <p className="mt-4 text-foreground/85">{t("atelier.fabriqueIntro")}</p>
          </div>

          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {fabrique.map((f) => (
              <div key={f.famille} className="border-t border-foreground/15 pt-5">
                <p className="m-0 text-[13px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-muted-foreground">
                  {f.famille}
                </p>
                <ul className="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
                  {f.items.map((it) => (
                    <li key={it.texte} className="flex gap-3">
                      <span aria-hidden="true" className="font-display text-primary">
                        —
                      </span>
                      <span>
                        {it.texte}
                        {it.sous && (
                          <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0 pl-[18px] text-foreground/80">
                            {it.sous.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* L'équipement sur toute la largeur : une case par appareil, sans case
          vide en fin de rangée. */}
      <section className="bg-surface">
        <div className="mx-auto max-w-page px-[clamp(16px,5vw,56px)] py-20">
          <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
            {t("atelier.equipementTitre")}
          </h2>
          <ul className="m-0 mt-10 grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {equipement.map((e, i) => {
              const Icone = EQUIP[i]
              return (
                <li key={e.nom} className="flex flex-col gap-4 rounded-sm border border-foreground/15 bg-background p-6">
                  <span className="flex text-primary">{Icone ? <Icone /> : null}</span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{e.role}</span>
                    <span className="font-display text-[24px] leading-[1.1]">{e.nom}</span>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">{t("atelier.equipementNote")}</p>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto grid max-w-page gap-x-16 gap-y-4 px-[clamp(16px,5vw,56px)] py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 className="m-0 font-display text-[clamp(30px,3.8vw,46px)] font-semibold leading-[1.08]">
            {t("atelier.equipeTitre")}
          </h2>
          <p className="m-0 text-[clamp(17px,1.5vw,20px)] leading-[1.55] text-foreground/85">
            {avecLogo(t("atelier.equipeTexte"))}
          </p>
        </div>
      </section>

      {/* Les trois photos ont leur propre section : la maquette les sort de la
          colonne de texte pour qu'elles puissent respirer sur toute la largeur. */}
      <section className="bg-surface">
        <div className="mx-auto max-w-page px-[clamp(16px,5vw,56px)] pb-6 pt-24">
          <p className="m-0 max-w-[68ch] text-[clamp(17px,1.5vw,20px)] leading-[1.55] text-foreground/85">
            {t("atelier.photosIntro")}
          </p>
        </div>
        <ul className="mx-auto flex max-w-page list-none gap-6 overflow-x-auto px-[clamp(16px,5vw,56px)] pb-24 pt-4">
          {photos.map((p, i) => (
            <li key={p.num} className="flex-[0_0_340px]">
              <figure className="m-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={PHOTOS[i]}
                  alt={p.texte}
                  loading="lazy"
                  className="block aspect-[3/4] w-full rounded-[2px] object-cover"
                />
                <figcaption className="mt-4 flex gap-4">
                  <span className="font-display text-[22px] leading-none text-muted-foreground">{p.num}</span>
                  <span className="text-base text-foreground/75">{p.texte}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <BandeCta lang={lang} titre={t("atelier.ctaTitre")} />
    </>
  )
}
