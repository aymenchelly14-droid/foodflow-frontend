import { useEffect, useState } from 'react'
import { api } from '../../api/foodflowApi.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import Alerte from '../../components/Alerte.jsx'

export default function ConfigurationGerant() {
  const { session } = useAuth()
  const token = session.token
  const [formulaire, setFormulaire] = useState({ horaires: '', tauxTva: '', devise: '' })
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [message, setMessage] = useState({ type: 'succes', texte: '' })

  useEffect(() => {
    api.configuration(token)
      .then((config) =>
        setFormulaire({
          horaires: config.horaires,
          tauxTva: String(config.tauxTva),
          devise: config.devise,
        }),
      )
      .catch((e) => setMessage({ type: 'erreur', texte: e.message }))
      .finally(() => setChargement(false))
  }, [token])

  function modifier(champ, valeur) {
    setFormulaire((precedent) => ({ ...precedent, [champ]: valeur }))
  }

  async function enregistrer(evenement) {
    evenement.preventDefault()
    setEnregistrement(true)
    setMessage({ type: 'succes', texte: '' })
    try {
      const maj = await api.modifierConfiguration(token, {
        horaires: formulaire.horaires.trim(),
        tauxTva: Number(formulaire.tauxTva),
        devise: formulaire.devise.trim().toUpperCase(),
      })
      setFormulaire({
        horaires: maj.horaires,
        tauxTva: String(maj.tauxTva),
        devise: maj.devise,
      })
      setMessage({ type: 'succes', texte: 'Configuration appliquée immédiatement.' })
    } catch (e) {
      setMessage({ type: 'erreur', texte: e.message })
    } finally {
      setEnregistrement(false)
    }
  }

  if (chargement) return <div className="squelette" />

  const pourcentageTva = Math.round(Number(formulaire.tauxTva || 0) * 100)

  return (
    <div className="grille-config">
      <form className="carte" onSubmit={enregistrer}>
        <h2>Paramètres du restaurant</h2>
        <p className="texte-secondaire petit">
          Les modifications sont appliquées sans redémarrage du serveur.
        </p>

        <div className="formulaire">
          <label className="champ">
            <span>Horaires d'ouverture</span>
            <input
              required
              maxLength={50}
              value={formulaire.horaires}
              onChange={(e) => modifier('horaires', e.target.value)}
              placeholder="09:00-23:00"
            />
          </label>

          <label className="champ">
            <span>Taux de TVA (entre 0 et 1, par exemple 0.19)</span>
            <input
              required
              type="number"
              step="0.01"
              min="0"
              max="1"
              value={formulaire.tauxTva}
              onChange={(e) => modifier('tauxTva', e.target.value)}
            />
          </label>

          <label className="champ">
            <span>Devise (3 lettres)</span>
            <input
              required
              maxLength={3}
              pattern="[A-Za-z]{3}"
              value={formulaire.devise}
              onChange={(e) => modifier('devise', e.target.value.toUpperCase())}
              placeholder="TND"
            />
          </label>

          <Alerte type={message.type}>{message.texte}</Alerte>

          <button type="submit" className="bouton bouton--principal bouton--large" disabled={enregistrement}>
            {enregistrement ? 'Enregistrement…' : 'Enregistrer la configuration'}
          </button>
        </div>
      </form>

      <aside className="carte apercu">
        <p className="surtitre">Aperçu en direct</p>
        <div>
          <p className="texte-secondaire">TVA appliquée</p>
          <p className="apercu__valeur">{pourcentageTva} %</p>
        </div>
        <p className="texte-secondaire">
          Horaires : <strong>{formulaire.horaires || '—'}</strong>
        </p>
        <p className="texte-secondaire">
          Devise : <strong>{formulaire.devise || '—'}</strong>
        </p>
      </aside>
    </div>
  )
}