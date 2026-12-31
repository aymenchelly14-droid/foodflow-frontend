import { requete } from './http.js'

export const api = {
  // Authentification (BF-12)
  inscrire: (donnees) => requete('/api/auth/inscription', { methode: 'POST', corps: donnees }),
  connecter: (donnees) => requete('/api/auth/connexion', { methode: 'POST', corps: donnees }),

  // Catalogue client (BF-01)
  catalogue: (token) => requete('/api/catalogue/plats', { token }),

  // Catégories (BF-02)
  categories: (token) => requete('/api/gerant/categories', { token }),
  creerCategorie: (token, donnees) =>
    requete('/api/gerant/categories', { methode: 'POST', corps: donnees, token }),
  modifierCategorie: (token, id, donnees) =>
    requete(`/api/gerant/categories/${id}`, { methode: 'PUT', corps: donnees, token }),
  changerStatutCategorie: (token, id, actif) =>
    requete(`/api/gerant/categories/${id}/statut?actif=${actif}`, { methode: 'PATCH', token }),

  // Plats (BF-02)
  plats: (token) => requete('/api/gerant/plats', { token }),
  creerPlat: (token, donnees) =>
    requete('/api/gerant/plats', { methode: 'POST', corps: donnees, token }),
  modifierPlat: (token, id, donnees) =>
    requete(`/api/gerant/plats/${id}`, { methode: 'PUT', corps: donnees, token }),
  changerDisponibilitePlat: (token, id, disponible) =>
    requete(`/api/gerant/plats/${id}/statut?disponible=${disponible}`, { methode: 'PATCH', token }),
  televerserImagePlat: (token, id, fichier) => {
    const formulaire = new FormData()
    formulaire.append('fichier', fichier)
    return requete(`/api/gerant/plats/${id}/image`, { methode: 'POST', corps: formulaire, token })
  },

  // Configuration (BF-11)
  configuration: (token) => requete('/api/gerant/configuration', { token }),
  modifierConfiguration: (token, donnees) =>
    requete('/api/gerant/configuration', { methode: 'PUT', corps: donnees, token }),

  // Commandes (BF-04, BF-05, BF-06)
  validerCommande: (token, donnees) =>
    requete('/api/commandes', { methode: 'POST', corps: donnees, token }),
  mesCommandes: (token) => requete('/api/commandes/mes-commandes', { token }),
  recommanderCommande: (token, id) =>
    requete(`/api/commandes/${id}/recommander`, { methode: 'POST', token }),
  // Paiement (BF-07)
payerCommande: (token, id, donnees) =>
  requete(`/api/commandes/${id}/paiement`, { methode: 'POST', corps: donnees, token }),

// Statuts (BF-08, BF-09, BF-10)
commandesParStatut: (token, statut) =>
  requete(`/api/commandes/par-statut?statut=${statut}`, { token }),
changerStatutCommande: (token, id, cible) =>
  requete(`/api/commandes/${id}/statut?cible=${cible}`, { methode: 'POST', token }),

// Tableau de bord (BF-13)
tableauDeBord: (token) => requete('/api/gerant/tableau-de-bord', { token }),
}
