"use client"

import { useEffect, useState } from "react"
import type { Locale } from "@/types"

/* --------------------------------------------------------------------------
 * Bouton « Appeler maintenant », fixé au bas de l'écran sur cellulaire,
 * page Urgence seulement, pendant les heures d'ouverture du Studio
 * (lundi au jeudi 12 h – 20 h, samedi 10 h – 14 h, heure de Montréal).
 * Hors des heures, il n'apparaît pas : la page dit alors quoi faire.
 * ----------------------------------------------------------------------- */

const HEURES: Record<number, [number, number] | null> = {
  0: null,
  1: [12 * 60, 20 * 60],
  2: [12 * 60, 20 * 60],
  3: [12 * 60, 20 * 60],
  4: [12 * 60, 20 * 60],
  5: null,
  6: [10 * 60, 14 * 60],
}

function ouvert(d: Date): boolean {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d)
  const jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.find((x) => x.type === "weekday")?.value || "")
  const min = Number(p.find((x) => x.type === "hour")?.value) * 60 + Number(p.find((x) => x.type === "minute")?.value)
  const h = HEURES[jour]
  return !!h && min >= h[0] && min < h[1]
}

export function AppelUrgence({ lang }: { lang: Locale }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const maj = () => setVisible(ouvert(new Date()))
    maj()
    const id = window.setInterval(maj, 60000)
    return () => window.clearInterval(id)
  }, [])
  /* Réserve la hauteur du bouton au bas de la page (pied de page compris), sur cellulaire. */
  useEffect(() => {
    if (!visible || window.matchMedia("(min-width: 768px)").matches) return
    const avant = document.body.style.paddingBottom
    document.body.style.paddingBottom = "76px"
    return () => {
      document.body.style.paddingBottom = avant
    }
  }, [visible])
  if (!visible) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-foreground/95 p-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden print:hidden">
      <a
        href="tel:+15148637805"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-primary text-[17px] font-medium text-primary-foreground no-underline"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        {lang === "en" ? "Call now · 514 863-7805" : "Appeler maintenant · 514 863-7805"}
      </a>
    </div>
  )
}
