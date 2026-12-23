import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api/foodflowApi.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Alerte from '../components/Alerte.jsx'

export default function AuthPage({ mode }) {
  const estInscription = mode === 'inscription'
  const { session, connecter, messageSession } = useAuth()
  const [formulaire, setFormulaire] = useState({ nom: '', email: '', motDePasse: '' })
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  // Une fois connecté, l'utilisateur est renvoyé vers l'accueil, qui le dirige vers son espace
  if (session) return <Navigate to="/" replace />

  function modifier(champ, valeur) {
    setFormulaire((precedent) => ({ ...precedent, [champ]: valeur }))
  }

  async function soumettre(evenement) {
    evenement.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      const donnees = estInscription
        ? await api.inscrire(formulaire)
        : await api.connecter({ email: formulaire.email, motDePasse: formulaire.motDePasse })
      connecter(donnees)
    } catch (e) {
      setErreur(e.message)
      setChargement(false)
    }
  }

  return (
    <div className="auth">
      <section className="auth__visuel">
        <div className="auth__halo" />
        <div className="auth__texte">
          <img src="/logo-icone.jpeg" alt="FoodFlow" className="auth__logo" />
          <span className="pastille">Plateforme restaurant nouvelle génération</span>
          <h1>Chaque commande, parfaitement orchestrée.</h1>
          <p>
            Menu, commandes, paiement et suivi réunis dans une expérience fluide pour vos clients
            et votre équipe.
          </p>
        </div>
        <ul className="auth__points">
          <li>Commande validée en moins de deux minutes</li>
          <li>Accès sécurisé selon le rôle de chacun</li>
          <li>Configuration appliquée sans redémarrage</li>
        </ul>
      </section>

      <section className="auth__formulaire">
        <div className="carte carte--auth animation-entree">
          <h2>{estInscription ? 'Créer un compte' : 'Bon retour parmi nous'}</h2>
          <p className="texte-secondaire">
            {estInscription
              ? 'Quelques informations suffisent pour commencer.'
              : 'Connectez-vous pour accéder à votre espace.'}
          </p>

          <form className="formulaire" onSubmit={soumettre}>
            {estInscription && (
              <label className="champ">
                <span>Nom complet</span>
                <input
                  required
                  maxLength={100}
                  value={formulaire.nom}
                  onChange={(e) => modifier('nom', e.target.value)}
                  placeholder="Ali Ben Salah"
                />
              </label>
            )}

            <label className="champ">
              <span>Adresse email</span>
              <input
                type="email"
                required
                maxLength={150}
                value={formulaire.email}
                onChange={(e) => modifier('email', e.target.value)}
                placeholder="vous@exemple.tn"
              />
            </label>

            <label className="champ">
              <span>Mot de passe</span>
              <input
                type="password"
                required
                minLength={estInscription ? 8 : undefined}
                maxLength={72}
                value={formulaire.motDePasse}
                onChange={(e) => modifier('motDePasse', e.target.value)}
                placeholder={estInscription ? '8 caractères minimum' : 'Votre mot de passe'}
              />
            </label>

            <Alerte type="erreur">{erreur || messageSession}</Alerte>

            <button type="submit" className="bouton bouton--principal bouton--large" disabled={chargement}>
              {chargement ? 'Un instant…' : estInscription ? 'Créer mon compte' : 'Se connecter'}
            </button>
          </form>

          <p className="pied-carte">
            {estInscription ? 'Déjà inscrit ? ' : 'Pas encore de compte ? '}
            <Link to={estInscription ? '/connexion' : '/inscription'}>
              {estInscription ? 'Se connecter' : "S'inscrire"}
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}