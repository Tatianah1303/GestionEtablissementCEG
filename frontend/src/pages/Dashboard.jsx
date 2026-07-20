// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import '../utils/chartSetup';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function charger() {
      setLoading(true);
      try {
        const data = await dashboardService.getStats();
        if (data.success) {
          setStats(data.stats);
        } else {
          setError(data.message || 'Impossible de charger les statistiques');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger les statistiques');
      } finally {
        setLoading(false);
      }
    }
    charger();
  }, []);

  const pieData = {
    labels: ['Garcons', 'Filles'],
    datasets: [
      {
        data: [stats?.nb_garcons ?? 0, stats?.nb_filles ?? 0],
        backgroundColor: ['#1f3a63', '#f4a831'],
        borderColor: 'var(--card)',
        borderWidth: 2,
      },
    ],
  };

  const barData = {
    labels: stats?.repartition_par_classe?.map((c) => c.nom_classe) ?? [],
    datasets: [
      {
        label: 'Eleves',
        data: stats?.repartition_par_classe?.map((c) => c.total_eleves) ?? [],
        backgroundColor: '#f4a831',
        borderRadius: 5,
        maxBarThickness: 42,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  };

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
      {loading && <p className="page-subtitle">Chargement des statistiques...</p>}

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

      <div className="dashboard-cols">
        <div className="panel">
          <h3>Repartition par sexe</h3>
          <p style={{ marginTop: '4px' }}>
            {stats?.nb_eleves ? `${stats.nb_eleves} eleve(s) inscrit(s)` : 'Aucun eleve pour le moment'}
          </p>
          {stats?.nb_eleves > 0 ? (
            <div className="chart-box chart-box-donut">
              <Pie data={pieData} options={chartOptions} />
            </div>
          ) : (
            !loading && <div className="empty-state">Pas encore de donnees a afficher.</div>
          )}
        </div>

        <div className="panel">
          <h3>Eleves par classe</h3>
          <p style={{ marginTop: '4px' }}>Repartition des effectifs.</p>
          {stats?.repartition_par_classe?.length > 0 ? (
            <div className="chart-box">
              <Bar data={barData} options={chartOptions} />
            </div>
          ) : (
            !loading && <div className="empty-state">Aucune classe pour le moment.</div>
          )}
        </div>
      </div>
    </div>
  );
}
