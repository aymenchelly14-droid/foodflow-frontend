import { useEffect, useState } from 'react'
import { api } from '../../api/foodflowApi.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import Alerte from '../../components/Alerte.jsx'

export default function CategoriesGerant() {
  const { session } = useAuth()
  const token = session.token
  const [categories, setCategories] = useState([])
  const [nouveauNom, setNouveauNom] = useState('')
  const [edition, setEdition] = useState(null)
  const [message, setMessage] = useState({ type: 'succes', texte: '' })

  async function rafraichir() {
    setCategories(await api.categories(token))
  }

  useEffect(() => {
    rafraichir().catch((e) => setMessage({ type: 'erreur', texte: e.message }))
  }, [])

  async function creer(evenement) {
    evenement.preventDefault()
    try {
      await api.creerCategorie(token, { nom: nouveauNom.trim() })
      setNouveauNom('')
      setMessage({ type: 'succes', texte: 'Catégorie créée.' })
      await rafraichir()
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    }
  }

  async function enregistrerEdition(evenement) {
    evenement.preventDefault()
    try {
      await api.modifierCategorie(token, edition.id, { nom: edition.nom.trim() })
      setEdition(null)
      setMessage({ type: 'succes', texte: 'Catégorie modifiée.' })
      await rafraichir()
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    }
  }

  async function basculer(categorie) {
    try {
      await api.changerStatutCategorie(token, categorie.id, !categorie.active)
      setMessage({
        type: 'succes',
        texte: categorie.active ? 'Catégorie désactivée.' : 'Catégorie réactivée.',
      })
      await rafraichir()
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    }
  }

  return (
    <>
      <Alerte type={message.type}>{message.texte}</Alerte>

      <div className="grille-gerant">
        <div className="carte">
          <h2>Nouvelle catégorie</h2>
          <p className="texte-secondaire petit">Exemples : Entrées, Pizzas, Desserts.</p>
          <form className="ligne-formulaire" onSubmit={creer}>
            <input
              required
              maxLength={80}
              value={nouveauNom}
              onChange={(e) => setNouveauNom(e.target.value)}
              placeholder="Nom de la catégorie"
            />
            <button type="submit" className="bouton bouton--principal">Ajouter</button>
          </form>
        </div>

        <div className="carte">
          <h2>
            Catégories
            <span className="compteur">{categories.length}</span>
          </h2>

          <ul className="liste">
            {categories.map((categorie) => (
              <li key={categorie.id} className="liste__element">
                {edition?.id === categorie.id ? (
                  <form className="ligne-formulaire" onSubmit={enregistrerEdition}>
                    <input
                      required
                      autoFocus
                      maxLength={80}
                      value={edition.nom}
                      onChange={(e) => setEdition({ ...edition, nom: e.target.value })}
                    />
                    <button type="submit" className="bouton bouton--principal bouton--petit">
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      className="bouton bouton--fantome bouton--petit"
                      onClick={() => setEdition(null)}
                    >
                      Annuler
                    </button>
                  </form>
                ) : (
                  <>
                    <div>
                      <strong>{categorie.nom}</strong>
                      <span className={`statut ${categorie.active ? 'statut--actif' : 'statut--inactif'}`}>
                        {categorie.active ? 'Active' : 'Désactivée'}
                      </span>
                    </div>
                    <div className="actions">
                      <button
                        type="button"
                        className="bouton bouton--fantome bouton--petit"
                        onClick={() => setEdition({ id: categorie.id, nom: categorie.nom })}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="bouton bouton--fantome bouton--petit"
                        onClick={() => basculer(categorie)}
                      >
                        {categorie.active ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>

          {categories.length === 0 && <div className="vide">Aucune catégorie pour le moment.</div>}
        </div>
      </div>
    </>
  )
}