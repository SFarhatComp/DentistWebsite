import { createHash, createHmac, timingSafeEqual } from "node:crypto"

/* --------------------------------------------------------------------------
 * Vérifie la signature JWS (HS256) que Netlify joint à ses webhooks de
 * formulaires, dans l'en-tête X-Webhook-Signature.
 *
 * Le jeton porte { iss: "netlify", sha256: <empreinte hex du corps> } : on
 * vérifie la signature HMAC avec le secret partagé, l'émetteur, puis que
 * l'empreinte correspond bien au corps reçu (sinon un jeton intercepté
 * pourrait accompagner un autre contenu).
 * ----------------------------------------------------------------------- */

function b64urlDecode(s: string): Buffer {
  return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64")
}

export function verifierSignatureNetlify(corps: string, jeton: string | null, secret: string): boolean {
  if (!jeton) return false
  const parties = jeton.split(".")
  if (parties.length !== 3) return false
  const [entete, charge, signature] = parties

  try {
    const h = JSON.parse(b64urlDecode(entete).toString("utf8")) as { alg?: string }
    if (h.alg !== "HS256") return false

    const attendue = createHmac("sha256", secret).update(`${entete}.${charge}`).digest()
    const recue = b64urlDecode(signature)
    if (recue.length !== attendue.length || !timingSafeEqual(recue, attendue)) return false

    const c = JSON.parse(b64urlDecode(charge).toString("utf8")) as { iss?: string; sha256?: string }
    if (c.iss !== "netlify") return false
    const empreinte = createHash("sha256").update(corps, "utf8").digest("hex")
    return typeof c.sha256 === "string" && c.sha256.toLowerCase() === empreinte
  } catch {
    return false
  }
}
