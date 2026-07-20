// src/components/RoleRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canAccess, defaultHomePath } from '../utils/permissions';

// Protege une route a la fois par authentification ET par role.
// path doit correspondre a une entree de NAV_ITEMS dans utils/permissions.js
export default function RoleRoute({ path, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccess(user?.role_utilisateur, path)) {
    // Redirige vers la page d'accueil correspondant au role de l'utilisateur
    // (jamais vers "/" en dur : pour l'admin par exemple "/" n'est pas
    // accessible, ce qui provoquerait une boucle de redirection infinie).
    const home = defaultHomePath(user?.role_utilisateur);
    if (home === path) {
      // Securite supplementaire : si meme la page d'accueil calculee est
      // celle qui vient d'echouer, on evite la boucle en deconnectant.
      return <Navigate to="/login" replace />;
    }
    return <Navigate to={home} replace />;
  }

  return children;
}
