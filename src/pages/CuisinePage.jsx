import { useEffect, useState } from 'react'
import { api } from '../api/foodflowApi.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Alerte from '../components/Alerte.jsx'

const COLONNES = [
  { statut: 'RECUE', libelle: 'Reçues', action: 'EN_PREPARATION', actionLibelle: 'Commencer' },
  { statut: 'EN_PREPARATION', libelle: 'En préparation', action: 'PRETE', actionLibelle: 'Marquer prête' },
]

export default function CuisinePage() {
  const { session } = useAuth()
  const [commandes, setCommandes] = useState([])
  const [message, setMessage] = useState({ type: 'succes', texte: '' })

  async function rafraichir() {
    const resultats = await Promise.all(
      COLONNES.map((col) => api.commandesParStatut(session.token, col.statut)),
    )
    setCommandes(resultats)
  }

  useEffect(() => {
    rafraichir().catch((e) => setMessage({ type: 'erreur', texte: e.message }))
  }, [])

  async function avancer(commandeId, cible) {
    try {
      await api.changerStatutCommande(session.token, commandeId, cible)
      setMessage({ type: 'succes', texte: 'Statut mis à jour.' })
      await rafraichir()
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    }
  }

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Espace cuisinier</p>
        <h1>Préparation des commandes</h1>
      </header>

      <Alerte type={message.type}>{message.texte}</Alerte>

      <div className="grille-gerant">
        {COLONNES.map((col, index) => (
          <div key={col.statut} className="carte">
            <h2>{col.libelle} <span className="compteur">{commandes[index]?.length ?? 0}</span></h2>
            <ul className="liste">
              {(commandes[index] ?? []).map((commande) => (
                <li key={commande.id} className="liste__element">
                  <div>
                    <strong>Commande n°{commande.id}</strong>
                    <p className="texte-secondaire petit">
                      {commande.lignes.map((l) => `${l.quantite}× ${l.nomPlat}`).join(', ')}
                    </p>
                  </div>
                  <div className="actions">
                    <button
                      type="button"
                      className="bouton bouton--principal bouton--petit"
                      onClick={() => avancer(commande.id, col.action)}
                    >
                      {col.actionLibelle}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}