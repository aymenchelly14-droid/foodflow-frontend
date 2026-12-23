import { useEffect, useState } from 'react'
import { api } from '../../api/foodflowApi.js'
import { urlImage } from '../../api/http.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import Alerte from '../../components/Alerte.jsx'
import { formaterPrix } from '../../utils/format.js'

const formulaireVide = {
  nom: '',
  description: '',
  prix: '',
  categorieId: '',
  allergenes: '',
  options: [],
  supplements: [],
}

// Transforme un plat reçu de l'API en valeurs de formulaire
function versFormulaire(plat) {
  return {
    nom: plat.nom,
    description: plat.description ?? '',
    prix: String(plat.prix),
    categorieId: String(plat.categorieId),
    allergenes: plat.allergenes.join(', '),
    options: plat.options.map((o) => ({ libelle: o.libelle, prix: String(o.prix) })),
    supplements: plat.supplements.map((s) => ({ libelle: s.libelle, prix: String(s.prix) })),
  }
}

// Transforme les valeurs du formulaire en requête pour l'API
function versRequete(formulaire) {
  const nettoyer = (elements) =>
    elements
      .filter((e) => e.libelle.trim() !== '')
      .map((e) => ({ libelle: e.libelle.trim(), prix: Number(e.prix) }))

  return {
    nom: formulaire.nom.trim(),
    description: formulaire.description.trim() || null,
    prix: Number(formulaire.prix),
    categorieId: Number(formulaire.categorieId),
    allergenes: formulaire.allergenes
      .split(',')
      .map((a) => a.trim())
      .filter((a) => a !== ''),
    options: nettoyer(formulaire.options),
    supplements: nettoyer(formulaire.supplements),
  }
}

function EditeurElements({ titre, elements, onChange }) {
  function modifier(index, champ, valeur) {
    onChange(elements.map((element, i) => (i === index ? { ...element, [champ]: valeur } : element)))
  }

  function supprimer(index) {
    onChange(elements.filter((_, i) => i !== index))
  }

  function ajouter() {
    onChange([...elements, { libelle: '', prix: '' }])
  }

  return (
    <div className="editeur">
      <div className="editeur__entete">
        <span>{titre}</span>
        <button type="button" className="bouton bouton--fantome bouton--petit" onClick={ajouter}>
          + Ajouter
        </button>
      </div>

      {elements.length === 0 && <p className="texte-secondaire petit">Aucun élément.</p>}

      {elements.map((element, index) => (
        <div key={index} className="editeur__ligne">
          <input
            required
            maxLength={100}
            placeholder="Libellé"
            value={element.libelle}
            onChange={(e) => modifier(index, 'libelle', e.target.value)}
          />
          <input
            required
            type="number"
            step="0.01"
            min="0"
            placeholder="Prix"
            value={element.prix}
            onChange={(e) => modifier(index, 'prix', e.target.value)}
          />
          <button
            type="button"
            className="bouton bouton--icone"
            onClick={() => supprimer(index)}
            aria-label="Supprimer cet élément"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

export default function PlatsGerant() {
  const { session } = useAuth()
  const token = session.token
  const [plats, setPlats] = useState([])
  const [categories, setCategories] = useState([])
  const [message, setMessage] = useState({ type: 'succes', texte: '' })
  const [modal, setModal] = useState(null)
  const [envoi, setEnvoi] = useState(null)

  async function rafraichir() {
    const [platsRecus, categoriesRecues] = await Promise.all([
      api.plats(token),
      api.categories(token),
    ])
    setPlats(platsRecus)
    setCategories(categoriesRecues.filter((categorie) => categorie.active))
  }

  useEffect(() => {
    rafraichir().catch((e) => setMessage({ type: 'erreur', texte: e.message }))
  }, [])

  function ouvrirCreation() {
    setModal({
      id: null,
      formulaire: {
        ...formulaireVide,
        categorieId: categories[0] ? String(categories[0].id) : '',
      },
      erreur: '',
    })
  }

  function ouvrirEdition(plat) {
    setModal({ id: plat.id, formulaire: versFormulaire(plat), erreur: '' })
  }

  function modifierChamp(champ, valeur) {
    setModal((precedent) => ({
      ...precedent,
      formulaire: { ...precedent.formulaire, [champ]: valeur },
    }))
  }

  async function enregistrer(evenement) {
    evenement.preventDefault()
    const requete = versRequete(modal.formulaire)
    try {
      if (modal.id === null) {
        await api.creerPlat(token, requete)
        setMessage({ type: 'succes', texte: 'Plat ajouté au menu.' })
      } else {
        await api.modifierPlat(token, modal.id, requete)
        setMessage({ type: 'succes', texte: 'Plat modifié.' })
      }
      setModal(null)
      await rafraichir()
    } catch (e) {
      setModal((precedent) => ({ ...precedent, erreur: e.message }))
    }
  }

  async function basculerDisponibilite(plat) {
    try {
      await api.changerDisponibilitePlat(token, plat.id, !plat.disponible)
      setMessage({
        type: 'succes',
        texte: plat.disponible ? 'Plat retiré de la carte client.' : 'Plat remis à la carte client.',
      })
      await rafraichir()
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    }
  }

  async function televerserImage(plat, fichier) {
    if (!fichier) return
    setEnvoi(plat.id)
    try {
      await api.televerserImagePlat(token, plat.id, fichier)
      setMessage({ type: 'succes', texte: 'Photo ajoutée au plat.' })
      await rafraichir()
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    } finally {
      setEnvoi(null)
    }
  }

  return (
    <div className="page">
      <div className="page__outils">
        <p className="texte-secondaire">{plats.length} plat(s) au total</p>
        <button
          type="button"
          className="bouton bouton--principal"
          onClick={ouvrirCreation}
          disabled={categories.length === 0}
        >
          + Nouveau plat
        </button>
      </div>

      {categories.length === 0 && (
        <Alerte type="erreur">Créez d'abord une catégorie active avant d'ajouter un plat.</Alerte>
      )}
      <Alerte type={message.type}>{message.texte}</Alerte>

      <div className="grille-plats">
        {plats.map((plat) => (
          <article key={plat.id} className="plat-carte">
            <div className="plat-carte__image">
              {plat.imageUrl ? (
                <img src={urlImage(plat.imageUrl)} alt={plat.nom} />
              ) : (
                <span>Aucune photo</span>
              )}
            </div>

            <div className="plat-carte__entete">
              <div>
                <h3>{plat.nom}</h3>
                <p className="texte-secondaire petit">{plat.categorieNom}</p>
              </div>
              <span className="prix">{formaterPrix(plat.prix)}</span>
            </div>

            {plat.description && <p className="texte-secondaire petit">{plat.description}</p>}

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

            <div className="plat-carte__actions">
              <span className={`statut ${plat.disponible ? 'statut--actif' : 'statut--inactif'}`}>
                {plat.disponible ? 'Disponible' : 'Indisponible'}
              </span>
              <div className="actions">
                <label className="bouton bouton--fantome bouton--petit">
                  {envoi === plat.id ? 'Envoi…' : 'Photo'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    disabled={envoi === plat.id}
                    onChange={(e) => {
                      televerserImage(plat, e.target.files[0])
                      e.target.value = ''
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="bouton bouton--fantome bouton--petit"
                  onClick={() => ouvrirEdition(plat)}
                >
                  Modifier
                </button>
                <button
                  type="button"
                  className="bouton bouton--fantome bouton--petit"
                  onClick={() => basculerDisponibilite(plat)}
                >
                  {plat.disponible ? 'Retirer' : 'Remettre'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {plats.length === 0 && <div className="vide">Aucun plat pour le moment.</div>}

      {modal && (
        <div className="modal-fond" onClick={() => setModal(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={enregistrer}>
            <div className="modal__entete">
              <h2>{modal.id === null ? 'Nouveau plat' : 'Modifier le plat'}</h2>
              <button
                type="button"
                className="bouton bouton--icone"
                onClick={() => setModal(null)}
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <div className="grille-formulaire">
              <label className="champ champ--large">
                <span>Nom du plat</span>
                <input
                  required
                  maxLength={120}
                  value={modal.formulaire.nom}
                  onChange={(e) => modifierChamp('nom', e.target.value)}
                  placeholder="Ex. Salade César"
                />
              </label>

              <label className="champ">
                <span>Catégorie</span>
                <select
                  required
                  value={modal.formulaire.categorieId}
                  onChange={(e) => modifierChamp('categorieId', e.target.value)}
                >
                  <option value="" disabled>Choisir une catégorie</option>
                  {categories.map((categorie) => (
                    <option key={categorie.id} value={categorie.id}>
                      {categorie.nom}
                    </option>
                  ))}
                </select>
              </label>

              <label className="champ">
                <span>Prix (TND)</span>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={modal.formulaire.prix}
                  onChange={(e) => modifierChamp('prix', e.target.value)}
                  placeholder="0.00"
                />
              </label>

              <label className="champ champ--large">
                <span>Description</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={modal.formulaire.description}
                  onChange={(e) => modifierChamp('description', e.target.value)}
                  placeholder="Ingrédients, préparation…"
                />
              </label>

              <label className="champ champ--large">
                <span>Allergènes (séparés par des virgules)</span>
                <input
                  maxLength={255}
                  value={modal.formulaire.allergenes}
                  onChange={(e) => modifierChamp('allergenes', e.target.value)}
                  placeholder="gluten, lait, fruits à coque"
                />
              </label>

              <div className="champ--large">
                <EditeurElements
                  titre="Options (taille, cuisson…)"
                  elements={modal.formulaire.options}
                  onChange={(valeur) => modifierChamp('options', valeur)}
                />
              </div>

              <div className="champ--large">
                <EditeurElements
                  titre="Suppléments"
                  elements={modal.formulaire.supplements}
                  onChange={(valeur) => modifierChamp('supplements', valeur)}
                />
              </div>
            </div>

            <Alerte type="erreur">{modal.erreur}</Alerte>

            <div className="modal__actions">
              <button type="button" className="bouton bouton--fantome" onClick={() => setModal(null)}>
                Annuler
              </button>
              <button type="submit" className="bouton bouton--principal">
                {modal.id === null ? 'Ajouter au menu' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}