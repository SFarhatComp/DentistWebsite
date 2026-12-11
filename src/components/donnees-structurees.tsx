/* --------------------------------------------------------------------------
 * Bloc de donnees structurees (JSON-LD) pour une page.
 *
 * Les chevrons sont echappes : une valeur contenant </script> fermerait sinon
 * la balise et sortirait du bloc. Meme protection que dans le gabarit racine.
 * ----------------------------------------------------------------------- */
export function DonneesStructurees({ donnees }: { donnees: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, String.fromCharCode(92) + "u003c") }}
    />
  )
}

/**
 * FAQ en donnees structurees. Google n'affiche plus ces questions en resultat
 * enrichi pour un cabinet, mais les moteurs de reponse (ChatGPT, Claude,
 * Perplexity) lisent volontiers des paires question-reponse explicites.
 */
export function faqJsonLd(questions: { question: string; reponse: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((x) => ({
      "@type": "Question",
      name: x.question,
      acceptedAnswer: { "@type": "Answer", text: x.reponse },
    })),
  }
}
