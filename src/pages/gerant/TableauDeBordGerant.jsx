import { useEffect, useState } from 'react'
import { api } from '../../api/foodflowApi.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import Alerte from '../../components/Alerte.jsx'
import { formaterPrix } from '../../utils/format.js'

export default function TableauDeBordGerant() {
  const { session } = useAuth()
  const [tableau, setTableau] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api.tableauDeBord(session.token)
      .then(setTableau)
      .catch((e) => setErreur(e.message))
  }, [session.token])

  if (erreur) return <Alerte type="erreur">{erreur}</Alerte>
  if (!tableau) return <div className="squelette" />

  return (
    <div className="grille-config">
      <div className="carte apercu">
        <p className="surtitre">Aujourd'hui</p>
        <div>
          <p className="texte-secondaire">Chiffre d'affaires TTC</p>
          <p className="apercu__valeur">{formaterPrix(tableau.chiffreAffairesTtc, tableau.devise)}</p>
        </div>
        <p className="texte-secondaire">
          CA HT : <strong>{formaterPrix(tableau.chiffreAffairesHt, tableau.devise)}</strong>
        </p>
        <p className="texte-secondaire">
          Commandes : <strong>{tableau.nombreCommandes}</strong> · Payées :{' '}
          <strong>{tableau.commandesPayees}</strong>
        </p>
      </div>

      <div className="carte">
        <h2>Répartition par statut</h2>
        <ul className="liste">
          {Object.entries(tableau.repartitionParStatut).map(([statut, nombre]) => (
            <li key={statut} className="liste__element">
              <span>{statut}</span>
              <strong>{nombre}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}