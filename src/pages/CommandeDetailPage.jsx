import { useLocation, useNavigate, useParams } from 'react-router-dom'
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

export default function CommandeDetailPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const commande = state?.commande

  if (!commande) {
    return (
      <div className="page">
        <div className="vide">Commande introuvable.</div>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Commande n°{id}</p>
        <h1>Merci pour votre commande</h1>
        <p className="texte-secondaire">
          Statut : {commande.statut} ·{' '}
          {libellesModeService[commande.modeService] ?? commande.modeService} ·{' '}
          {libellesModePaiement[commande.modePaiement] ?? commande.modePaiement}
          {commande.payee ? ' · Payée' : ' · À régler'}
        </p>
      </header>

      <div className="carte">
        <ul className="liste">
          {commande.lignes.map((ligne, index) => (
            <li key={index} className="liste__element">
              <div>
                <span>{ligne.quantite}× {ligne.nomPlat}</span>
                {ligne.options.length > 0 && (
                  <p className="texte-secondaire petit">
                    Options : {ligne.options.map((o) => o.libelle).join(', ')}
                  </p>
                )}
                {ligne.supplements.length > 0 && (
                  <p className="texte-secondaire petit">
                    Suppléments : {ligne.supplements.map((s) => s.libelle).join(', ')}
                  </p>
                )}
              </div>
              <span className="prix">{formaterPrix(ligne.sousTotal, commande.devise)}</span>
            </li>
          ))}
        </ul>

        <p className="texte-secondaire">
          Total HT : {formaterPrix(commande.totalHt, commande.devise)}
        </p>
        <p className="texte-secondaire">
          TVA : {Math.round(commande.tauxTva * 100)} %
        </p>
        <p className="prix">
          Total TTC : {formaterPrix(commande.totalTtc, commande.devise)}
        </p>

        {!commande.payee && (
          <div className="actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="bouton bouton--principal"
              onClick={() => navigate(`/commandes/${commande.id}/paiement`, { state: { commande } })}
            >
              Payer cette commande
            </button>
          </div>
        )}
      </div>
    </div>
  )
}