// src/components/Sidebar.jsx
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { visibleNavItems } from '../utils/permissions';

const ROLE_LABELS = {
  administrateur: 'Administrateur',
  directeur: 'Directeur',
  enseignant: 'Enseignant',
};

export default function Sidebar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const items = visibleNavItems(user?.role_utilisateur);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="mark">CEG</span>
        <span className="label">GestionCEG</span>
      </div>

      <div className="sidebar-etab">
        <span className="eyebrow">Etablissement</span>
        <div className="etab-name">{user?.nom_etab || `N° ${user?.id_etab}`}</div>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={location.pathname === item.path ? 'active' : ''}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-role">
          <span>{ROLE_LABELS[user?.role_utilisateur] || user?.role_utilisateur}</span>
        </div>
        <button onClick={handleLogout}>Deconnexion</button>
      </div>
    </aside>
  );
}
