import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { usePanier } from '../panier/PanierContext.jsx'

const libellesRoles = {
  CLIENT: 'Client',
  GERANT: 'Gérant',
  CUISINIER: 'Cuisinier',
}

export default function Layout() {
  const { session, deconnecter } = useAuth()
  const { lignes } = usePanier()
  const navigate = useNavigate()

  const nombreArticles = lignes.reduce((total, ligne) => total + ligne.quantite, 0)

  function sortir() {
    deconnecter()
    navigate('/connexion')
  }

  return (
    <div className="app">
      <header className="entete">
        <div className="entete__contenu">
          <Link to="/" className="marque marque--lien">
            <img src="/logo-icone.jpeg" alt="" className="marque__logo-img" />
            <span className="marque__nom">FoodFlow</span>
          </Link>

          {session && (
            <nav className="navigation">
              {(session.role === 'CLIENT' || session.role === 'GERANT') && (
                <>
                  <NavLink to="/menu" className="navigation__lien">Menu</NavLink>
                  <NavLink to="/panier" className="navigation__lien">
                    Panier{nombreArticles > 0 ? ` (${nombreArticles})` : ''}
                  </NavLink>
                  <NavLink to="/commandes" className="navigation__lien">Commandes</NavLink>
                </>
              )}
              {session.role === 'GERANT' && (
                <NavLink to="/gerant" className="navigation__lien">Gestion</NavLink>
              )}
              {session.role === 'CUISINIER' && (
                <NavLink to="/cuisine" className="navigation__lien">Cuisine</NavLink>
              )}
            </nav>
          )}

          <div className="entete__utilisateur">
            {session ? (
              <>
                <span className="badge">{libellesRoles[session.role]}</span>
                <button type="button" className="bouton bouton--fantome bouton--petit" onClick={sortir}>
                  Se déconnecter
                </button>
              </>
            ) : (
              <>
                <Link to="/connexion" className="bouton bouton--fantome bouton--petit">
                  Se connecter
                </Link>
                <Link to="/inscription" className="bouton bouton--principal bouton--petit">
                  S'inscrire
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="contenu">
        <Outlet />
      </main>
    </div>
  )
}