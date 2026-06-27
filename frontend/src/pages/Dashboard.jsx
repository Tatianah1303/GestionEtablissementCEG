// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function charger() {
      try {
        const data = await dashboardService.getStats();
        if (data.success) setStats(data.stats);
      } catch (err) {
        setError('Impossible de charger les statistiques');
      }
    }
    charger();
  }, []);

  const pctGarcons = stats && stats.nb_eleves > 0 ? (stats.nb_garcons / stats.nb_eleves) * 100 : 0;
  const pctFilles = stats && stats.nb_eleves > 0 ? (stats.nb_filles / stats.nb_eleves) * 100 : 0;
  const maxClasseCount = stats ? Math.max(1, ...stats.repartition_par_classe.map((c) => c.total_eleves)) : 1;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Tableau de bord</span>
          <h2>{user?.nom_etab || `Etablissement n°${user?.id_etab}`}</h2>
          <p className="page-subtitle">Connecte en tant que {user?.role_utilisateur}</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="stat-grid">
        <div className="stat-card" style={{ '--accent-color': 'var(--ink-700)' }}>
          <div className="stat-value">{stats?.nb_classes ?? '-'}</div>
          <div className="stat-label">Classes</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--ochre-500)' }}>
          <div className="stat-value">{stats?.nb_eleves ?? '-'}</div>
          <div className="stat-label">Eleves au total</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--green-600)' }}>
          <div className="stat-value">{stats?.nb_garcons ?? '-'}</div>
          <div className="stat-label">Garcons</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--red-600)' }}>
          <div className="stat-value">{stats?.nb_filles ?? '-'}</div>
          <div className="stat-label">Filles</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '24px' }}>
        <div className="panel">
          <h3>Repartition par sexe</h3>
          <p style={{ marginTop: '4px' }}>
            {stats?.nb_eleves ? `${stats.nb_eleves} eleve(s) inscrit(s)` : 'Aucun eleve pour le moment'}
          </p>
          {stats?.nb_eleves > 0 && (
            <>
              <div className="sexe-bar">
                <div className="seg-m" style={{ width: `${pctGarcons}%` }}></div>
                <div className="seg-f" style={{ width: `${pctFilles}%` }}></div>
              </div>
              <div className="sexe-legend">
                <span><span className="dot-legend" style={{ background: 'var(--ink-700)' }}></span>Garcons ({stats.nb_garcons})</span>
                <span><span className="dot-legend" style={{ background: 'var(--ochre-500)' }}></span>Filles ({stats.nb_filles})</span>
              </div>
            </>
          )}
        </div>

        <div className="panel">
          <h3>Eleves par classe</h3>
          <p style={{ marginTop: '4px' }}>Repartition des effectifs.</p>
          <div style={{ marginTop: '12px' }}>
            {stats?.repartition_par_classe?.length > 0 ? (
              stats.repartition_par_classe.map((c) => (
                <div className="classe-bar-row" key={c.id_classe}>
                  <span className="classe-name">{c.nom_classe}</span>
                  <div className="classe-bar-track">
                    <div className="classe-bar-fill" style={{ width: `${(c.total_eleves / maxClasseCount) * 100}%` }}></div>
                  </div>
                  <span className="classe-count">{c.total_eleves}</span>
                </div>
              ))
            ) : (
              <p>Aucune classe pour le moment.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
