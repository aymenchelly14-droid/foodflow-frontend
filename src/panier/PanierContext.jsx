import { createContext, useContext, useMemo, useState } from 'react'

const CLE_PANIER = 'foodflow.panier'
const PanierContext = createContext(null)

function lirePanier() {
  try {
    return JSON.parse(localStorage.getItem(CLE_PANIER)) ?? []
  } catch {
    return []
  }
}

/** Clé stable d'une ligne : plat + options + suppléments (deux variantes = deux lignes). */
function cleLigne(ligne) {
  const opts = [...ligne.options].map((o) => o.libelle).sort().join('|')
  const sups = [...ligne.supplements].map((s) => s.libelle).sort().join('|')
  return `${ligne.platId}#${opts}#${sups}`
}

function sauvegarder(lignes) {
  localStorage.setItem(CLE_PANIER, JSON.stringify(lignes))
}

export function PanierProvider({ children }) {
  const [lignes, setLignes] = useState(lirePanier)

  const valeur = useMemo(
    () => ({
      lignes,
      ajouter(plat, { quantite = 1, options = [], supplements = [] } = {}) {
        const nouvelle = {
          platId: plat.id,
          nom: plat.nom,
          prixUnitaire: plat.prix,
          quantite,
          options,
          supplements,
        }
        setLignes((precedent) => {
          const cle = cleLigne(nouvelle)
          const existante = precedent.find((l) => cleLigne(l) === cle)
          const suivant = existante
            ? precedent.map((l) =>
                cleLigne(l) === cle ? { ...l, quantite: l.quantite + quantite } : l,
              )
            : [...precedent, nouvelle]
          sauvegarder(suivant)
          return suivant
        })
      },
      modifierQuantite(index, quantite) {
        setLignes((precedent) => {
          const suivant = precedent
            .map((l, i) => (i === index ? { ...l, quantite } : l))
            .filter((l) => l.quantite > 0)
          sauvegarder(suivant)
          return suivant
        })
      },
      retirer(index) {
        setLignes((precedent) => {
          const suivant = precedent.filter((_, i) => i !== index)
          sauvegarder(suivant)
          return suivant
        })
      },
      vider() {
        localStorage.removeItem(CLE_PANIER)
        setLignes([])
      },
    }),
    [lignes],
  )

  return <PanierContext.Provider value={valeur}>{children}</PanierContext.Provider>
}

export function usePanier() {
  const contexte = useContext(PanierContext)
  if (!contexte) throw new Error('usePanier doit être utilisé à l\'intérieur de PanierProvider.')
  return contexte
}

export function sousTotalLigne(ligne) {
  const extras =
    ligne.options.reduce((s, o) => s + Number(o.prix), 0) +
    ligne.supplements.reduce((s, s2) => s + Number(s2.prix), 0)
  return (Number(ligne.prixUnitaire) + extras) * ligne.quantite
}