/** @type {import('next').NextConfig} */

/* --------------------------------------------------------------------------
 * En-têtes de sécurité, posés par Next.js lui-même.
 *
 * Ceux de netlify.toml ne s'appliquent qu'aux fichiers statiques servis par
 * le CDN : les pages rendues par Next n'en recevaient aucun (vérifié le
 * 7 décembre 2026 sur studiodefacto.ca/fr). D'où leur place ici.
 *
 * CSP sans nonce, pour garder les pages pré-rendues (rapides et mises en
 * cache) : 'unsafe-inline' reste donc permis pour les scripts, mais toutes
 * les autres portes sont fermées — aucune origine externe hors Google
 * Analytics et Google Ads (après consentement) et la carte Google, aucun <object>, aucune
 * soumission de formulaire ailleurs que sur le site, aucun encadrement du
 * site par un tiers.
 * ----------------------------------------------------------------------- */

const isDev = process.env.NODE_ENV === "development"

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://*.googleusercontent.com https://maps.gstatic.com https://maps.googleapis.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://www.google.ca",
  "font-src 'self' data:",
  // centre.studiodefacto.ca : Ethos (copie directe des demandes, questionnaire de santé).
  "connect-src 'self' https://centre.studiodefacto.ca https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com",
  // calendar.google.com : page de réservation de la consultation gratuite.
  "frame-src https://www.google.com https://maps.google.com https://calendar.google.com",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "upgrade-insecure-requests",
].join("; ")

const enTetesSecurite = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
]

const nextConfig = {
  reactStrictMode: true,
  // Ne pas annoncer la pile technique (« X-Powered-By: Next.js »).
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: enTetesSecurite },
      // Les points d'API ne doivent jamais être indexés ni encadrés.
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ]
  },
}

module.exports = nextConfig
