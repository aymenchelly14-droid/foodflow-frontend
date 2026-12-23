const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:8081'

// Événement envoyé quand le serveur refuse le jeton d'une session active
export const EVENEMENT_SESSION_EXPIREE = 'foodflow:session-expiree'

export class ErreurApi extends Error {
  constructor(message, statut) {
    super(message)
    this.name = 'ErreurApi'
    this.statut = statut
  }
}

const MESSAGES_PAR_DEFAUT = {
  401: 'Votre connexion a expiré. Veuillez vous reconnecter.',
  403: "Vous n'avez pas accès à cette fonction.",
}

export async function requete(chemin, { methode = 'GET', corps, token } = {}) {
  const estFormulaire = corps instanceof FormData
  const entetes = { Accept: 'application/json' }
  if (corps !== undefined && !estFormulaire) entetes['Content-Type'] = 'application/json'
  if (token) entetes.Authorization = `Bearer ${token}`

  let reponse
  try {
    reponse = await fetch(`${URL_API}${chemin}`, {
      method: methode,
      headers: entetes,
      body: corps === undefined ? undefined : estFormulaire ? corps : JSON.stringify(corps),
    })
  } catch {
    throw new ErreurApi("Le serveur est injoignable. Vérifiez qu'il est démarré.", 0)
  }

  const donnees = await reponse.json().catch(() => null)

  if (!reponse.ok) {
    // Un jeton refusé pendant une session active : on déconnecte l'utilisateur
    if (reponse.status === 401 && token) {
      window.dispatchEvent(new Event(EVENEMENT_SESSION_EXPIREE))
    }
    const message = donnees?.message ?? MESSAGES_PAR_DEFAUT[reponse.status] ?? 'Une erreur est survenue.'
    throw new ErreurApi(message, reponse.status)
  }
  return donnees
}

// Construit l'adresse complète d'une photo renvoyée par l'API (ex. /images/plats/x.jpg)
export function urlImage(chemin) {
  return chemin ? `${URL_API}${chemin}` : null
}