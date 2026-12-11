import type { MetadataRoute } from "next"

/* --------------------------------------------------------------------------
 * Robots.
 *
 * La regle « * » laisse deja passer tout le monde. Les robots des moteurs de
 * reponse (ChatGPT, Claude, Perplexity, Bing, Apple) sont nommes quand meme :
 * certains outils d'audit et certains hebergeurs ne lisent que les regles qui
 * les nomment, et une liste explicite dit clairement l'intention — le studio
 * veut etre lu et cite par ces assistants.
 *
 *  - OAI-SearchBot / ChatGPT-User : recherche de ChatGPT et visites a la
 *    demande d'un utilisateur. GPTBot : entrainement des modeles d'OpenAI.
 *  - Claude-SearchBot / Claude-User / ClaudeBot : equivalents d'Anthropic.
 *  - Bingbot : ChatGPT s'appuie en partie sur l'index de Bing.
 * ----------------------------------------------------------------------- */
const INTERDIT = ["/admin", "/__forms.html", "/api/"]

const ROBOTS_IA = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Bingbot",
  "Applebot",
  "Google-Extended",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: INTERDIT },
      { userAgent: ROBOTS_IA, allow: "/", disallow: INTERDIT },
    ],
    sitemap: "https://studiodefacto.ca/sitemap.xml",
    host: "https://studiodefacto.ca",
  }
}
