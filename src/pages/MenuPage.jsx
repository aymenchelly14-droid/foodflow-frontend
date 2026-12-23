import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/foodflowApi.js'
import { urlImage } from '../api/http.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { usePanier } from '../panier/PanierContext.jsx'
import Alerte from '../components/Alerte.jsx'
import { formaterPrix } from '../utils/format.js'

const TOUTES = 'Toutes'

export default function MenuPage() {
  const { session } = useAuth()
  const { ajouter } = usePanier()
  const [plats, setPlats] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState(TOUTES)
  const [messagePanier, setMessagePanier] = useState('')

  useEffect(() => {
    let annule = false
    api.catalogue(session.token)
      .then((donnees) => {
        if (!annule) setPlats(donnees)
      })
      .catch((e) => {
        if (!annule) setErreur(e.message)
      })
      .finally(() => {
        if (!annule) setChargement(false)
      })
    return () => {
      annule = true
    }
  }, [session.token])

  const categories = useMemo(
    () => [...new Set(plats.map((plat) => plat.categorieNom))],
    [plats],
  )

  const groupes = useMemo(() => {
    const terme = recherche.trim().toLowerCase()
    const filtres = plats.filter(
      (plat) =>
        (categorie === TOUTES || plat.categorieNom === categorie) &&
        (terme === '' || plat.nom.toLowerCase().includes(terme)),
    )

    const parCategorie = new Map()
    filtres.forEach((plat) => {
      if (!parCategorie.has(plat.categorieNom)) parCategorie.set(plat.categorieNom, [])
      parCategorie.get(plat.categorieNom).push(plat)
    })
    return [...parCategorie.entries()]
  }, [plats, recherche, categorie])

  function ajouterAuPanier(plat) {
    ajouter(plat)
    setMessagePanier(`« ${plat.nom} » ajouté au panier.`)
  }

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Carte du restaurant</p>
        <h1>Que souhaitez-vous goûter ?</h1>
        <p className="texte-secondaire">Découvrez nos plats, leurs options et leurs allergènes.</p>
      </header>

      <div className="page__outils">
        <div className="chips" role="group" aria-label="Filtrer par catégorie">
          {[TOUTES, ...categories].map((nom) => (
            <button
              key={nom}
              type="button"
              className={`chip ${categorie === nom ? 'chip--actif' : ''}`}
              onClick={() => setCategorie(nom)}
            >
              {nom}
            </button>
          ))}
        </div>
        <input
          className="recherche"
          type="search"
          placeholder="Rechercher un plat…"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      <Alerte type="erreur">{erreur}</Alerte>
      <Alerte type="succes">{messagePanier}</Alerte>

      {chargement && (
        <div className="grille-plats">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="squelette" />
          ))}
        </div>
      )}

      {!chargement && !erreur && groupes.length === 0 && (
        <div className="vide">Aucun plat ne correspond à votre recherche.</div>
      )}

      {groupes.map(([nomCategorie, platsCategorie]) => (
        <section key={nomCategorie} className="groupe">
          <h2 className="groupe__titre">{nomCategorie}</h2>
          <div className="grille-plats">
            {platsCategorie.map((plat) => (
              <article key={plat.id} className="plat-carte">
                <div className="plat-carte__image">
                  {plat.imageUrl ? (
                    <img src={urlImage(plat.imageUrl)} alt={plat.nom} />
                  ) : (
                    <span>Photo à venir</span>
                  )}
                </div>

                <div className="plat-carte__entete">
                  <h3>{plat.nom}</h3>
                  <span className="prix">{formaterPrix(plat.prix)}</span>
                </div>

                <p className="texte-secondaire petit">
                  {plat.description || 'Description bientôt disponible.'}
                </p>

                {plat.options.length > 0 && (
                  <div className="options">
                    <span className="options__titre">Options</span>
                    {plat.options.map((option, index) => (
                      <span key={index} className="etiquette etiquette--doux">
                        {option.libelle} +{formaterPrix(option.prix)}
                      </span>
                    ))}
                  </div>
                )}

                {plat.supplements.length > 0 && (
                  <div className="options">
                    <span className="options__titre">Suppléments</span>
                    {plat.supplements.map((supplement, index) => (
                      <span key={index} className="etiquette etiquette--doux">
                        {supplement.libelle} +{formaterPrix(supplement.prix)}
                      </span>
                    ))}
                  </div>
                )}

                {plat.allergenes.length > 0 && (
                  <div className="etiquettes">
                    {plat.allergenes.map((allergene) => (
                      <span key={allergene} className="etiquette">
                        {allergene}
                      </span>
                    ))}
                  </div>
                )}

                <div className="plat-carte__actions">
                  <button
                    type="button"
                    className="bouton bouton--principal bouton--petit"
                    disabled={!plat.disponible}
                    onClick={() => ajouterAuPanier(plat)}
                  >
                    {plat.disponible ? 'Ajouter au panier' : 'Indisponible'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}