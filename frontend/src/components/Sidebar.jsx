// src/components/Sidebar.jsx
import { useEffect, useState } from 'react';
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
  const [open, setOpen] = useState(false);

  // Ferme le menu mobile a chaque changement de page
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Empeche le scroll du fond quand le menu mobile est ouvert
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const [dark, setDark] = useState(() => {
    const v = localStorage.getItem('theme');
    return v === 'dark';
  });

  useEffect(() => {
    document.body.classList.toggle('theme-dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  const items = visibleNavItems(user?.role_utilisateur);

  return (
    <>
      <header className="topbar">
        <span className="label">GestionCEG</span>
        <button
          type="button"
          className="topbar-toggle"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? '✕' : '☰'}
        </button>
      </header>

      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-brand">
          <span className="mark">CEG</span>
          <span className="label">GestionCEG</span>
        </div>

        <div className="sidebar-etab">
          <span className="eyebrow">Etablissement</span>
          <div className="etab-name">{user?.role_utilisateur === 'administrateur' ? 'Global' : (user?.nom_etab || `N° ${user?.id_etab}`)}</div>
        </div>

        <nav className="sidebar-nav">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? 'active' : ''}
              onClick={() => setOpen(false)}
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
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setDark((v) => !v)}>{dark ? 'Mode clair' : 'Mode sombre'}</button>
            <button onClick={handleLogout}>Deconnexion</button>
          </div>
        </div>
      </aside>
    </>
  );
}
