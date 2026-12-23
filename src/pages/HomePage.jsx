import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { formaterPrix } from '../utils/format.js'
import './HomePage.css'

const fonctionnalites = [
  {
    numero: '01',
    titre: 'Menu toujours à jour',
    texte: 'Catégories, plats, options, suppléments et allergènes, modifiés en direct par le gérant.',
  },
  {
    numero: '02',
    titre: 'Commande personnalisée',
    texte: 'Options et suppléments, mode sur place, à emporter ou livraison, et total détaillé avec la TVA.',
  },
  {
    numero: '03',
    titre: 'Recommander en un clic',
    texte: 'Relancez une commande passée avec les prix du jour. Les plats indisponibles sont signalés avant validation.',
  },
  {
    numero: '04',
    titre: 'Paiement simplifié',
    texte: 'Carte bancaire, espèces ou portefeuille mobile, avec un reçu adapté au mode de paiement choisi.',
  },
  {
    numero: '05',
    titre: 'Suivi en temps réel',
    texte: "Reçue, en préparation, prête, livrée : le client suit l'avancement sans relancer le restaurant.",
  },
  {
    numero: '06',
    titre: 'Espaces dédiés',
    texte: 'Client, gérant et cuisinier accèdent chacun aux seules fonctions de leur rôle.',
  },
]

const etapes = [
  {
    chiffre: '1',
    titre: 'Créez votre compte',
    texte: 'Une inscription rapide, et votre accès est immédiat.',
  },
  {
    chiffre: '2',
    titre: 'Composez votre commande',
    texte: 'Parcourez la carte, personnalisez vos plats et choisissez votre mode de livraison.',
  },
  {
    chiffre: '3',
    titre: 'Suivez votre commande',
    texte: "Le statut évolue automatiquement, de la réception jusqu'à la remise.",
  },
]

const destinationsParRole = {
  CLIENT: '/menu',
  GERANT: '/gerant',
  CUISINIER: '/cuisine',
}

export default function HomePage() {
  const { session } = useAuth()

  // Un utilisateur déjà connecté est renvoyé directement vers son espace
  if (session) {
    return <Navigate to={destinationsParRole[session.role] ?? '/menu'} replace />
  }

  const annee = new Date().getFullYear()

  return (
    <div className="accueil">
      {/* ===== Présentation ===== */}
      <section className="accueil-hero">
        <div className="accueil-hero__bloc">
          <span className="pastille">Plateforme de commande pour restaurant</span>

          <h1 className="accueil-hero__titre">
            Une commande <span>parfaitement orchestrée</span>, de la carte à la table.
          </h1>

          <p className="accueil-hero__texte">
            FoodFlow réunit le menu, la prise de commande, le paiement et le suivi de préparation
            dans une seule expérience fluide, pour vos clients comme pour votre équipe.
          </p>

          <div className="accueil-hero__actions">
            <Link to="/inscription" className="bouton bouton--principal bouton--grand">
              Créer mon compte
            </Link>
            <Link to="/connexion" className="bouton bouton--fantome bouton--grand">
              Se connecter
            </Link>
          </div>

          <ul className="accueil-hero__preuves">
            <li>Menu toujours à jour</li>
            <li>Suivi en temps réel</li>
            <li>Accès selon le rôle</li>
          </ul>
        </div>

        {/* Visuel décoratif : exemples illustratifs, non reliés au serveur */}
        <div className="accueil-visuel" aria-hidden="true">
          <article className="plat-carte accueil-carte-plat">
            <div className="plat-carte__entete">
              <div>
                <h3>Salade César</h3>
                <p className="texte-secondaire petit">Entrées</p>
              </div>
              <span className="prix">{formaterPrix(12.5)}</span>
            </div>

            <p className="texte-secondaire petit">
              Laitue croquante, croûtons dorés et copeaux de parmesan.
            </p>

            <div className="options">
              <span className="options__titre">Options</span>
              <span className="etiquette etiquette--doux">Grande taille +{formaterPrix(3)}</span>
            </div>

            <div className="etiquettes">
              <span className="etiquette">gluten</span>
            </div>
          </article>

          <div className="accueil-carte-statut">
            <div>
              <p className="texte-secondaire petit">Commande n°24</p>
              <strong>Votre plat est prêt</strong>
            </div>
            <span className="statut statut--actif">Prête</span>
          </div>
        </div>
      </section>

      {/* ===== Fonctionnalités ===== */}
      <section id="fonctionnalites" className="accueil-section">
        <div className="accueil-section__entete">
          <p className="surtitre">Fonctionnalités</p>
          <h2>Tout ce qu'il faut pour servir sans friction</h2>
          <p className="texte-secondaire">
            Chaque fonctionnalité répond à un besoin concret du restaurant et de ses clients.
          </p>
        </div>

        <div className="accueil-grille">
          {fonctionnalites.map((fonction) => (
            <article key={fonction.numero} className="accueil-fonction">
              <span className="accueil-fonction__numero">{fonction.numero}</span>
              <h3>{fonction.titre}</h3>
              <p className="texte-secondaire">{fonction.texte}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ===== Parcours ===== */}
      <section id="comment" className="accueil-section">
        <div className="accueil-section__entete">
          <p className="surtitre">Comment ça marche</p>
          <h2>Trois étapes pour commander</h2>
        </div>

        <div className="accueil-etapes">
          {etapes.map((etape) => (
            <article key={etape.chiffre} className="accueil-etape">
              <span className="accueil-etape__chiffre">{etape.chiffre}</span>
              <h3>{etape.titre}</h3>
              <p className="texte-secondaire">{etape.texte}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ===== Appel à l'action ===== */}
      <section className="accueil-appel">
        <div>
          <h2>Prêt à simplifier votre service ?</h2>
          <p className="texte-secondaire">
            Créez un compte client en quelques secondes et composez votre première commande.
          </p>
        </div>
        <Link to="/inscription" className="bouton bouton--principal bouton--grand">
          Commencer maintenant
        </Link>
      </section>

      {/* ===== Pied de page ===== */}
      <footer className="accueil-pied">
        <span>© {annee} FoodFlow · Projet pédagogique</span>
        <span>Paiements et notifications simulés à des fins de démonstration</span>
      </footer>
    </div>
  )
}