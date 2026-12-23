import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { EVENEMENT_SESSION_EXPIREE } from '../api/http.js'

const CLE_SESSION = 'foodflow.session'
const AuthContext = createContext(null)

function lireSession() {
  try {
    return JSON.parse(localStorage.getItem(CLE_SESSION)) ?? null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(lireSession)
  const [messageSession, setMessageSession] = useState('')

  useEffect(() => {
    function surExpiration() {
      localStorage.removeItem(CLE_SESSION)
      setSession(null)
      setMessageSession('Votre connexion a expiré. Veuillez vous reconnecter.')
    }
    window.addEventListener(EVENEMENT_SESSION_EXPIREE, surExpiration)
    return () => window.removeEventListener(EVENEMENT_SESSION_EXPIREE, surExpiration)
  }, [])

  const valeur = useMemo(
    () => ({
      session,
      messageSession,
      connecter(donnees) {
        localStorage.setItem(CLE_SESSION, JSON.stringify(donnees))
        setSession(donnees)
        setMessageSession('')
      },
      deconnecter() {
        localStorage.removeItem(CLE_SESSION)
        setSession(null)
        setMessageSession('')
      },
    }),
    [session, messageSession],
  )

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexte = useContext(AuthContext)
  if (!contexte) throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider.')
  return contexte
}