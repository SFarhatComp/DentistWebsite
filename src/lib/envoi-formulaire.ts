/* --------------------------------------------------------------------------
 * Envoi des formulaires du site.
 *
 * Deux destinations, envoyées en même temps :
 *
 *  1. Netlify Forms (/__forms.html) — la voie principale. C'est sa réponse
 *     qui décide si la personne voit « Merci ». Netlify garde la soumission
 *     et déclenche le courriel au Studio.
 *  2. Ethos, le centre de messagerie du Studio, directement. Si la voie
 *     Netlify → Ethos casse un jour, la demande arrive quand même dans Ethos.
 *     Ethos fusionne les deux arrivées d'une même demande.
 *
 * Chaque envoi porte aussi la provenance de la visite (pub Meta, Google,
 * fiche Google…), lue par lireProvenance().
 * ----------------------------------------------------------------------- */

import { lireProvenance } from "./provenance"

const ETHOS = "https://centre.studiodefacto.ca/hooks/site"

export async function envoyerFormulaire(nomFormulaire: string, champs: FormData | URLSearchParams): Promise<void> {
  const corps = new URLSearchParams()
  champs.forEach((v, k) => {
    if (typeof v === "string") corps.append(k, v)
  })
  corps.set("form-name", nomFormulaire)
  const p = lireProvenance()
  corps.set("source", p.source)
  corps.set("campagne", p.campagne)
  corps.set("arrivee", p.arrivee)

  /* Vers Ethos : requête « simple » (text/plain) pour éviter toute
     vérification préalable du navigateur ; la réponse n'est pas lisible
     et n'a pas besoin de l'être. */
  try {
    const data: Record<string, string> = {}
    corps.forEach((v, k) => {
      if (k !== "form-name") data[k] = v
    })
    void fetch(ETHOS, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ form_name: nomFormulaire, site_url: window.location.origin, direct: true, data }),
    }).catch(() => {})
  } catch {
    /* Ethos injoignable : Netlify suffit. */
  }

  const reponse = await fetch("/__forms.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: corps.toString(),
  })
  if (!reponse.ok || reponse.redirected) throw new Error(String(reponse.status))
}
