"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { capterProvenance } from "@/lib/provenance"

/* Retient d'où vient la visite (pub, fiche Google, recherche…), pour la joindre
   aux demandes envoyées. Rien n'est envoyé tant que la personne ne remplit pas
   un formulaire. */
export function Provenance() {
  const chemin = usePathname()
  useEffect(() => {
    capterProvenance()
  }, [chemin])
  return null
}
