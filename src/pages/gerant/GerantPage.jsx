import { useState } from 'react'
import PlatsGerant from './PlatsGerant.jsx'
import CategoriesGerant from './CategoriesGerant.jsx'
import ConfigurationGerant from './ConfigurationGerant.jsx'
import TableauDeBordGerant from './TableauDeBordGerant.jsx'

const onglets = [
  { id: 'plats', libelle: 'Plats' },
  { id: 'categories', libelle: 'Catégories' },
  { id: 'configuration', libelle: 'Configuration' },
  { id: 'tableau', libelle: 'Tableau de bord' },
]

export default function GerantPage() {
  const [ongletActif, setOngletActif] = useState('plats')

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Espace gérant</p>
        <h1>Gestion du restaurant</h1>
        <p className="texte-secondaire">
          Menu, catégories, paramètres et activité du jour, appliqués immédiatement.
        </p>
      </header>

      <div className="segments" role="tablist">
        {onglets.map((onglet) => (
          <button
            key={onglet.id}
            type="button"
            role="tab"
            aria-selected={ongletActif === onglet.id}
            className={`segments__bouton ${ongletActif === onglet.id ? 'segments__bouton--actif' : ''}`}
            onClick={() => setOngletActif(onglet.id)}
          >
            {onglet.libelle}
          </button>
        ))}
      </div>

      {ongletActif === 'plats' && <PlatsGerant />}
      {ongletActif === 'categories' && <CategoriesGerant />}
      {ongletActif === 'configuration' && <ConfigurationGerant />}
      {ongletActif === 'tableau' && <TableauDeBordGerant />}
    </div>
  )
}