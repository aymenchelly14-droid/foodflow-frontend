import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/foodflowApi.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { usePanier, sousTotalLigne } from '../panier/PanierContext.jsx'
import Alerte from '../components/Alerte.jsx'
import { formaterPrix } from '../utils/format.js'

const MODES_SERVICE = [
  { valeur: 'SUR_PLACE', libelle: 'Sur place' },
  { valeur: 'A_EMPORTER', libelle: 'À emporter' },
  { valeur: 'LIVRAISON', libelle: 'Livraison' },
]

const MODES_PAIEMENT = [
  { valeur: 'CARTE', libelle: 'Carte bancaire' },
  { valeur: 'ESPECES', libelle: 'Espèces' },
  { valeur: 'PORTEFEUILLE_MOBILE', libelle: 'Portefeuille mobile' },
]

export default function PanierPage() {
  const { session } = useAuth()
  const { lignes, modifierQuantite, retirer, vider } = usePanier()
  const navigate = useNavigate()
  const [modeService, setModeService] = useState('SUR_PLACE')
  const [modePaiement, setModePaiement] = useState('CARTE')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const totalHt = lignes.reduce((s, l) => s + sousTotalLigne(l), 0)

  async function valider() {
    setErreur('')
    setChargement(true)
    try {
      const commande = await api.validerCommande(session.token, {
        modeService,
        modePaiement,
        lignes: lignes.map((l) => ({
          platId: l.platId,
          quantite: l.quantite,
          options: l.options,
          supplements: l.supplements,
        })),
      })
      vider()
      navigate(`/commandes/${commande.id}`, { state: { commande } })
    } catch (e) {
      setErreur(e.message)
      setChargement(false)
    }
  }

  if (lignes.length === 0) {
    return (
      <div className="page">
        <header className="page__entete">
          <p className="surtitre">Panier</p>
          <h1>Votre panier est vide</h1>
          <p className="texte-secondaire">Ajoutez des plats depuis la carte pour commander.</p>
        </header>
        <Link to="/menu" className="bouton bouton--principal">Voir la carte</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Panier</p>
        <h1>Récapitulatif de votre commande</h1>
      </header>

      <div className="grille-gerant">
        <div className="carte">
          <h2>Lignes</h2>
          <ul className="liste">
            {lignes.map((ligne, index) => (
              <li key={index} className="liste__element">
                <div>
                  <strong>{ligne.nom}</strong>
                  <p className="texte-secondaire petit">
                    {formaterPrix(ligne.prixUnitaire)}
                    {ligne.options.map((o) => ` + ${o.libelle} (${formaterPrix(o.prix)})`).join('')}
                    {ligne.supplements.map((s) => ` + ${s.libelle} (${formaterPrix(s.prix)})`).join('')}
                  </p>
                </div>
                <div className="actions">
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={ligne.quantite}
                    onChange={(e) => modifierQuantite(index, Number(e.target.value))}
                    style={{ width: 70 }}
                  />
                  <span className="prix">{formaterPrix(sousTotalLigne(ligne))}</span>
                  <button
                    type="button"
                    className="bouton bouton--icone"
                    onClick={() => retirer(index)}
                    aria-label="Retirer"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="carte">
          <h2>Validation</h2>
          <div className="formulaire">
            <label className="champ">
              <span>Mode de service</span>
              <select value={modeService} onChange={(e) => setModeService(e.target.value)}>
                {MODES_SERVICE.map((m) => (
                  <option key={m.valeur} value={m.valeur}>{m.libelle}</option>
                ))}
              </select>
            </label>
            <label className="champ">
              <span>Mode de paiement</span>
              <select value={modePaiement} onChange={(e) => setModePaiement(e.target.value)}>
                {MODES_PAIEMENT.map((m) => (
                  <option key={m.valeur} value={m.valeur}>{m.libelle}</option>
                ))}
              </select>
            </label>

            <p className="texte-secondaire">
              Total HT : <strong>{formaterPrix(totalHt)}</strong>
            </p>
            <p className="texte-secondaire petit">
              La TVA et la devise sont appliquées par le serveur à la validation.
            </p>

            <Alerte type="erreur">{erreur}</Alerte>

            <button
              type="button"
              className="bouton bouton--principal bouton--large"
              onClick={valider}
              disabled={chargement}
            >
              {chargement ? 'Validation…' : 'Valider la commande'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}