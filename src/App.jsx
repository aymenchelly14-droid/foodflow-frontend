import { Navigate, Route, Routes } from 'react-router-dom'
import RouteProtegee from './auth/RouteProtegee.jsx'
import Layout from './components/Layout.jsx'
import AuthPage from './pages/AuthPage.jsx'
import HomePage from './pages/HomePage.jsx'
import MenuPage from './pages/MenuPage.jsx'
import PanierPage from './pages/PanierPage.jsx'
import CommandesPage from './pages/CommandesPage.jsx'
import CommandeDetailPage from './pages/CommandeDetailPage.jsx'
import GerantPage from './pages/gerant/GerantPage.jsx'

function CuisineEnAttente() {
  return (
    <div className="page">
      <header className="page__entete">
        <p className="surtitre">Espace cuisinier</p>
        <h1>Bientôt disponible</h1>
        <p className="texte-secondaire">La préparation des commandes sera ajoutée au Sprint 3.</p>
      </header>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/connexion" element={<AuthPage mode="connexion" />} />
      <Route path="/inscription" element={<AuthPage mode="inscription" />} />

      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />

        <Route
          path="/menu"
          element={
            <RouteProtegee roles={['CLIENT', 'GERANT']}>
              <MenuPage />
            </RouteProtegee>
          }
        />

        <Route
          path="/panier"
          element={
            <RouteProtegee roles={['CLIENT', 'GERANT']}>
              <PanierPage />
            </RouteProtegee>
          }
        />

        <Route
          path="/commandes"
          element={
            <RouteProtegee roles={['CLIENT', 'GERANT']}>
              <CommandesPage />
            </RouteProtegee>
          }
        />

        <Route
          path="/commandes/:id"
          element={
            <RouteProtegee roles={['CLIENT', 'GERANT']}>
              <CommandeDetailPage />
            </RouteProtegee>
          }
        />

        <Route
          path="/gerant"
          element={
            <RouteProtegee roles={['GERANT']}>
              <GerantPage />
            </RouteProtegee>
          }
        />

        <Route
          path="/cuisine"
          element={
            <RouteProtegee roles={['CUISINIER']}>
              <CuisineEnAttente />
            </RouteProtegee>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}