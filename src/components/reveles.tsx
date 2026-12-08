"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/* --------------------------------------------------------------------------
 * Révélation des sections au défilement.
 *
 * Ne masque que ce qui est sous la ligne de flottaison au chargement : ce qui
 * est déjà à l'écran ne clignote jamais. Sans JavaScript, ou si la personne a
 * demandé moins de mouvement, tout reste simplement visible.
 * ----------------------------------------------------------------------- */

export function Reveles() {
  const chemin = usePathname()

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (!("IntersectionObserver" in window)) return

    const obs = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) {
          if (!e.isIntersecting) continue
          e.target.classList.add("revele")
          obs.unobserve(e.target)
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
    )

    const hauteur = window.innerHeight
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (el.classList.contains("revele")) return
      if (el.getBoundingClientRect().top < hauteur * 0.9) return
      el.classList.add("a-reveler")
      obs.observe(el)
    })

    return () => obs.disconnect()
  }, [chemin])

  return null
}
