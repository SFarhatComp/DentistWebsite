/* --------------------------------------------------------------------------
 * Provenance d'une visite : d'où vient la personne qui remplit un formulaire.
 *
 * Lue une fois, à l'arrivée sur le site (premier contact), puis gardée 30
 * jours dans le navigateur. Rien de personnel : seulement la source (pub
 * Meta, pub Google, fiche Google, recherche, autre site, accès direct), le
 * nom de la campagne s'il y en a un et la page d'arrivée.
 * ----------------------------------------------------------------------- */

const CLE = "df_provenance"
const DUREE = 30 * 24 * 3600 * 1000

export interface Provenance {
  source: string
  campagne: string
  arrivee: string
}

const vide: Provenance = { source: "Accès direct", campagne: "", arrivee: "" }

function deduire(u: URL, referent: string): Provenance {
  const q = u.searchParams
  const utm = (q.get("utm_source") || "").toLowerCase()
  const medium = (q.get("utm_medium") || "").toLowerCase()
  const campagne = q.get("utm_campaign") || ""
  const arrivee = u.pathname
  let source = ""
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid") || (utm.includes("google") && /cpc|ppc|paid|ads/.test(medium))) source = "Google (pub)"
  else if (q.get("fbclid") && /cpc|paid|ads/.test(medium)) source = "Meta (pub)"
  else if (/facebook|instagram|meta|fb|ig/.test(utm) && /cpc|paid|ads/.test(medium)) source = "Meta (pub)"
  else if (utm === "gbp" || utm.includes("business") || medium === "organic_gbp" || (utm.includes("google") && medium.includes("maps"))) source = "Google (fiche)"
  else if (utm.includes("instagram") || utm === "ig") source = "Instagram"
  else if (utm.includes("facebook") || utm === "fb" || q.get("fbclid")) source = "Facebook"
  else if (utm) source = utm
  else if (referent) {
    let h = ""
    try {
      h = new URL(referent).hostname.replace(/^www\./, "")
    } catch {
      h = ""
    }
    if (!h || h.endsWith("studiodefacto.ca")) source = ""
    else if (/google\./.test(h)) source = "Recherche Google"
    else if (/bing\.|duckduckgo|yahoo|ecosia/.test(h)) source = "Recherche (autre)"
    else if (/instagram\./.test(h)) source = "Instagram"
    else if (/facebook\.|fb\.com|messenger\./.test(h)) source = "Facebook"
    else source = "Site : " + h
  }
  return { source: source || "Accès direct", campagne, arrivee }
}

/** À appeler à chaque chargement de page : garde le premier contact connu. */
export function capterProvenance(): void {
  try {
    const actuel = window.localStorage.getItem(CLE)
    const garde = actuel ? (JSON.parse(actuel) as Provenance & { t: number }) : null
    const nouveau = deduire(new URL(window.location.href), document.referrer)
    const frais = garde && Date.now() - garde.t < DUREE
    /* Une source payante ou nommée remplace un simple « accès direct ». */
    if (!frais || (garde.source === "Accès direct" && nouveau.source !== "Accès direct")) {
      window.localStorage.setItem(CLE, JSON.stringify({ ...nouveau, t: Date.now() }))
    }
  } catch {
    /* Stockage indisponible : la provenance restera « Accès direct ». */
  }
}

export function lireProvenance(): Provenance {
  try {
    const v = window.localStorage.getItem(CLE)
    if (!v) return vide
    const p = JSON.parse(v) as Provenance
    return { source: p.source || vide.source, campagne: p.campagne || "", arrivee: p.arrivee || "" }
  } catch {
    return vide
  }
}
