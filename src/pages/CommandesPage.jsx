import { useEffect, useState } from 'react'
import { api } from '../api/foodflowApi.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { usePanier } from '../panier/PanierContext.jsx'
import Alerte from '../components/Alerte.jsx'
import { formaterPrix } from '../utils/format.js'

const libellesModeService = {
  SUR_PLACE: 'Sur place',
  A_EMPORTER: 'À emporter',
  LIVRAISON: 'Livraison',
}

const libellesModePaiement = {
  CARTE: 'Carte bancaire',
  ESPECES: 'Espèces',
  PORTEFEUILLE_MOBILE: 'Portefeuille mobile',
}

export default function CommandesPage() {
  const { session } = useAuth()
  const { ajouter } = usePanier()
  const [commandes, setCommandes] = useState([])
  const [message, setMessage] = useState({ type: 'succes', texte: '' })

  useEffect(() => {
    api.mesCommandes(session.token)
      .then(setCommandes)
      .catch((e) => setMessage({ type: 'erreur', texte: e.message }))
  }, [session.token])

  async function recommander(commande) {
    try {
      const resultat = await api.recommanderCommande(session.token, commande.id)
      resultat.lignes.forEach((ligne) =>
        ajouter(
          { id: ligne.platId, nom: ligne.nomPlat, prix: ligne.prixUnitaire },
          { quantite: ligne.quantite, options: ligne.options, supplements: ligne.supplements },
        ),
      )
      const texte = resultat.platsIndisponibles.length > 0
        ? `Commande ajoutée au panier. Indisponibles : ${resultat.platsIndisponibles.join(', ')}.`
        : 'Commande ajoutée au panier.'
      setMessage({ type: 'succes', texte })
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    }
  }

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Mes commandes</p>
        <h1>Historique</h1>
      </header>

      <Alerte type={message.type}>{message.texte}</Alerte>

      {commandes.length === 0 && <div className="vide">Aucune commande pour le moment.</div>}

      <ul className="liste">
        {commandes.map((commande) => (
          <li key={commande.id} className="liste__element">
            <div>
              <strong>Commande n°{commande.id}</strong>
              <p className="texte-secondaire petit">
                {new Date(commande.dateCreation).toLocaleString('fr-FR')} ·{' '}
                {libellesModeService[commande.modeService] ?? commande.modeService} ·{' '}
                {libellesModePaiement[commande.modePaiement] ?? commande.modePaiement}
              </p>
              <p className="texte-secondaire petit">
                {commande.lignes.map((l) => `${l.quantite}× ${l.nomPlat}`).join(', ')}
              </p>
            </div>
            <div className="actions">
              <span className="prix">{formaterPrix(commande.totalTtc, commande.devise)}</span>
              <button
                type="button"
                className="bouton bouton--fantome bouton--petit"
                onClick={() => recommander(commande)}
              >
                Recommander
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}