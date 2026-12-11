import type { Metadata } from "next"
import { Cormorant_Garamond, Inter, League_Spartan } from "next/font/google"
import "./globals.css"

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
})

/* La maquette ne se sert de League Spartan qu'aux cinq etiquettes « Stade N »
   du schema du parcours. C'est peu, mais ces etiquettes sont la legende du
   diagramme : en Inter elles se confondent avec le texte courant. */
const leagueSpartan = League_Spartan({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-etiquette",
  display: "swap",
})

export const metadata: Metadata = {
  title: { default: "Studio Dentaire [de facto]", template: "%s | Studio Dentaire [de facto]" },
  description:
    "Studio dentaire indépendant à Ahuntsic, Montréal. Dr Bader Ramdani, dentiste généraliste. Laboratoire dentaire intégré.",
  metadataBase: new URL("https://studiodefacto.ca"),
  alternates: {
    // « x-default » dit a Google quelle version servir a qui n'est ni
    // francophone ni anglophone declare. Sans elle, il choisit au hasard.
    languages: { fr: "/fr", en: "/en", "x-default": "/fr" },
  },
  openGraph: {
    type: "website",
    siteName: "Studio Dentaire [de facto]",
    locale: "fr_CA",
    alternateLocale: "en_CA",
    url: "https://studiodefacto.ca/fr",
    images: [{ url: "/v2/facade.webp", width: 1200, height: 1600, alt: "La façade du studio au 728, rue Fleury Est" }],
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "Dentiste",
}

/* --------------------------------------------------------------------------
 * Fiche de l'etablissement, en donnees structurees.
 *
 * C'est ce que Google lit pour savoir qu'il s'agit d'un cabinet dentaire reel,
 * ou il se trouve et ce qu'il offre. Un bloc complet ne garantit pas le
 * referencement, mais un bloc pauvre le freine : sans coordonnees ni image,
 * rien ne rattache le site a un lieu.
 *
 * Les coordonnees sont celles du 728 rue Fleury Est, relevees sur
 * OpenStreetMap. Elles doivent pointer sur la porte, pas sur le quartier.
 * ----------------------------------------------------------------------- */
const SITE = "https://studiodefacto.ca"

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  "@id": `${SITE}/#studio`,
  // La raison sociale, sans crochets : ce champ sert a Google et aux annuaires
  // pour identifier l'entreprise, et doit correspondre au nom sous lequel le
  // studio est enregistre. La marque crochetee est partout ailleurs, ou elle
  // s'adresse a un lecteur.
  name: "Studio Dentaire De Facto",
  alternateName: "Studio Dentaire [de facto]",
  description:
    "Studio dentaire independant a Ahuntsic, Montreal. Dr Bader Ramdani, dentiste generaliste. Examen complet, urgence le jour meme, laboratoire dentaire integre.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "728 rue Fleury Est",
    addressLocality: "Montréal",
    addressRegion: "QC",
    postalCode: "H2C 1P1",
    addressCountry: "CA",
  },
  geo: { "@type": "GeoCoordinates", latitude: 45.5560771, longitude: -73.6600516 },
  hasMap: "https://www.google.com/maps/search/?api=1&query=Studio+Dentaire+De+Facto&query_place_id=ChIJEfgA87kZyUwRwwGvP4RCgbg",
  telephone: "+1-514-863-7805",
  email: "info@studiodefacto.ca",
  url: SITE,
  image: `${SITE}/v2/facade.webp`,
  logo: `${SITE}/v2/logo.svg`,
  priceRange: "$$",
  currenciesAccepted: "CAD",
  paymentAccepted: "Comptant, débit, carte de crédit, Régime canadien de soins dentaires (RCSD)",
  inLanguage: ["fr-CA", "en-CA"],
  // Quartiers que le studio vise (decision du 6 octobre 2026) : c'est ce que
  // lisent Google et les assistants pour repondre a « dentiste a Villeray ».
  areaServed: [
    { "@type": "City", name: "Montréal" },
    { "@type": "AdministrativeArea", name: "Ahuntsic-Cartierville" },
    { "@type": "Place", name: "Ahuntsic, Montréal" },
    { "@type": "Place", name: "Cartierville, Montréal" },
    { "@type": "AdministrativeArea", name: "Montréal-Nord" },
    { "@type": "Place", name: "Villeray, Montréal" },
    { "@type": "Place", name: "Saint-Michel, Montréal" },
    { "@type": "Place", name: "Sud de Laval" },
  ],
  isAcceptingNewPatients: true,
  knowsLanguage: ["fr", "en", "ar"],
  sameAs: ["https://www.instagram.com/de.facto.studio/"],
  medicalSpecialty: "Dentistry",
  founder: { "@id": `${SITE}/#dr-bader-ramdani` },
  employee: { "@id": `${SITE}/#dr-bader-ramdani` },
  // Du lundi au jeudi 12 h – 20 h, samedi 10 h – 14 h (horaire du 6 décembre 2026).
  // Le vendredi 12 h – 20 h s'ajoute apres le 18 decembre 2026, dernier vendredi
  // du Dr Ramdani a l'exterieur : validFrom le fait entrer en vigueur seul.
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "12:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Friday"], opens: "12:00", closes: "20:00", validFrom: "2026-12-19" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "10:00", closes: "14:00" },
  ],
  availableService: [
    { "@type": "MedicalProcedure", name: "Examen dentaire complet" },
    { "@type": "MedicalProcedure", name: "Nettoyage et détartrage" },
    { "@type": "MedicalProcedure", name: "Urgence dentaire" },
    { "@type": "MedicalProcedure", name: "Couronnes, ponts et prothèses" },
    { "@type": "MedicalProcedure", name: "Traitement de canal" },
    { "@type": "MedicalProcedure", name: "Obturations" },
    { "@type": "MedicalProcedure", name: "Extraction et dents de sagesse" },
    { "@type": "MedicalProcedure", name: "Aligneurs transparents" },
    { "@type": "MedicalProcedure", name: "Facettes et blanchiment" },
    { "@type": "MedicalProcedure", name: "Dentisterie familiale et pour enfants" },
  ],
}

/* --------------------------------------------------------------------------
 * Le dentiste, en donnees structurees.
 *
 * Une fiche Person distincte, reliee au studio par son @id, permet a Google
 * d'associer la recherche « Dr Bader Ramdani » au site. Son adresse est
 * l'ancre du bloc « Le dentiste » de la page a propos.
 * ----------------------------------------------------------------------- */
const dentisteJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE}/#dr-bader-ramdani`,
  name: "Dr Bader Ramdani",
  givenName: "Bader",
  familyName: "Ramdani",
  honorificPrefix: "Dr",
  jobTitle: "Dentiste généraliste",
  description:
    "Dentiste generaliste a Ahuntsic, Montreal. Ne a Montreal, a grandi dans le quartier Saint-Michel. Diplome en medecine dentaire de l'Universite Laval (2021), membre de l'Ordre des dentistes du Quebec. Fondateur du Studio Dentaire De Facto. Donne gratuitement des ateliers d'education dentaire dans les organismes communautaires de Montreal.",
  url: `${SITE}/fr/a-propos#dr-bader-ramdani`,
  worksFor: { "@id": `${SITE}/#studio` },
  workLocation: { "@id": `${SITE}/#studio` },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Université Laval" },
  memberOf: { "@type": "Organization", name: "Ordre des dentistes du Québec", url: "https://www.odq.qc.ca" },
  knowsLanguage: ["fr", "en", "ar"],
  homeLocation: { "@type": "Place", name: "Saint-Michel, Montréal" },
  telephone: "+1-514-863-7805",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${inter.variable} ${leagueSpartan.variable}`}>
      <head>
        {/* Les chevrons sont echappes : sans cela, une valeur contenant
            </script> fermerait la balise et sortirait du bloc JSON-LD. Toutes
            les valeurs sont litterales aujourd hui, mais la protection ne coute
            rien et survit aux modifications futures. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, String.fromCharCode(92) + "u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dentisteJsonLd).replace(/</g, String.fromCharCode(92) + "u003c") }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
