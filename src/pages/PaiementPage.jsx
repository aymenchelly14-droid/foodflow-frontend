import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/foodflowApi.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Alerte from '../components/Alerte.jsx'
import { formaterPrix } from '../utils/format.js'

export default function PaiementPage() {
  const { session } = useAuth()
  const { id } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const commande = state?.commande
  const [numeroCarte, setNumeroCarte] = useState('')
  const [recu, setRecu] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  if (!commande) {
    return <div className="page"><div className="vide">Commande introuvable.</div></div>
  }

  async function payer() {
    setErreur('')
    setChargement(true)
    try {
      const resultat = await api.payerCommande(session.token, id, { numeroCarte })
      setRecu(resultat)
    } catch (e) {
      setErreur(e.message)
    } finally {
      setChargement(false)
    }
  }

  if (recu) {
    return (
      <div className="page">
        <header className="page__entete">
          <p className="surtitre">Reçu</p>
          <h1>Paiement confirmé</h1>
        </header>
        <div className="carte">
          <p className="texte-secondaire">Référence : <strong>{recu.reference}</strong></p>
          <p className="texte-secondaire">Mode : <strong>{recu.modePaiement}</strong></p>
          <p className="texte-secondaire">
            Montant : <strong>{formaterPrix(recu.montantTtc, recu.devise)}</strong>
          </p>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{recu.lignesRecu}</pre>
          <button
            type="button"
            className="bouton bouton--principal"
            onClick={() => navigate('/commandes')}
          >
            Retour à mes commandes
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Paiement</p>
        <h1>Régler la commande n°{id}</h1>
        <p className="texte-secondaire">
          Montant à payer : {formaterPrix(commande.totalTtc, commande.devise)} · Mode :{' '}
          {commande.modePaiement}
        </p>
      </header>

      <div className="carte">
        {commande.modePaiement === 'CARTE' && (
          <label className="champ">
            <span>Numéro de carte</span>
            <input
              value={numeroCarte}
              onChange={(e) => setNumeroCarte(e.target.value)}
              placeholder="4111 1111 1111 1111"
              maxLength={32}
            />
          </label>
        )}

        <Alerte type="erreur">{erreur}</Alerte>

        <div className="actions" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="bouton bouton--principal"
            onClick={payer}
            disabled={chargement}
          >
            {chargement ? 'Paiement…' : 'Payer'}
          </button>
        </div>
      </div>
    </div>
  )
}