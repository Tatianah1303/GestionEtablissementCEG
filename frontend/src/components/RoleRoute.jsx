// src/components/RoleRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canAccess } from '../utils/permissions';

// Protege une route a la fois par authentification ET par role.
// path doit correspondre a une entree de NAV_ITEMS dans utils/permissions.js
export default function RoleRoute({ path, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccess(user?.role_utilisateur, path)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
