// src/pages/AdminOverview.jsx
//
// Page d'accueil du compte administrateur global : il choisit d'abord
// l'etablissement qu'il veut consulter, puis voit les statistiques de cet
// etablissement (graphiques) et une revue de tous les bulletins des eleves,
// filtrable par classe et par examen.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pie, Bar } from 'react-chartjs-2';
import { etablissementService } from '../services/etablissementService';
import { classeService } from '../services/classeService';
import { examenService } from '../services/examenService';
import { bulletinService } from '../services/bulletinService';
import { dashboardService } from '../services/dashboardService';
import '../utils/chartSetup';

function mention(moyenne) {
  if (moyenne === null || moyenne === undefined) return { label: '-', classe: 'badge-neutral' };
  if (moyenne >= 16) return { label: 'Excellent', classe: 'badge-green' };
  if (moyenne >= 14) return { label: 'Tres bien', classe: 'badge-green' };
  if (moyenne >= 12) return { label: 'Bien', classe: 'badge-ochre' };
  if (moyenne >= 10) return { label: 'Passable', classe: 'badge-neutral' };
  return { label: 'Insuffisant', classe: 'badge-red' };
}

export default function AdminOverview() {
  const [etabs, setEtabs] = useState([]);
  const [selected, setSelected] = useState('');
  const [classes, setClasses] = useState([]);
  const [examens, setExamens] = useState([]);
  const [idClasse, setIdClasse] = useState('');
  const [idExamen, setIdExamen] = useState('');
  const [stats, setStats] = useState(null);
  const [bulletins, setBulletins] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Classement de tous les etablissements (independant de l'etablissement selectionne ci-dessus)
  const [classement, setClassement] = useState(null);
  const [classementExamen, setClassementExamen] = useState(null);
  const [nomClasseFiltre, setNomClasseFiltre] = useState('');
  const [classementLoading, setClassementLoading] = useState(false);
  const [classementError, setClassementError] = useState('');

  // Charge la liste des etablissements une seule fois
  useEffect(() => {
    (async () => {
      try {
        const data = await etablissementService.getAll();
        setEtabs(data || []);
      } catch (err) {
        setError('Impossible de charger la liste des etablissements');
      }
    })();
  }, []);

  // Charge les examens une seule fois (ils sont communs a tous les etablissements)
  useEffect(() => {
    (async () => {
      try {
        const data = await examenService.getAll();
        setExamens(data || []);
      } catch (err) {
        // silencieux : le filtre examen restera juste vide
      }
    })();
  }, []);

  // A chaque changement d'etablissement selectionne : classes + stats + bulletins
  useEffect(() => {
    if (!selected) {
      setClasses([]);
      setStats(null);
      setBulletins([]);
      return;
    }
    setIdClasse('');
    charger(selected, '', idExamen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // A chaque changement de classe ou d'examen : recharger la revue de bulletins
  useEffect(() => {
    if (!selected) return;
    charger(selected, idClasse, idExamen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idClasse, idExamen]);

  const charger = async (id_etab, id_classe, id_examen) => {
    setError('');
    setLoading(true);
    try {
      const [cls, st, bl] = await Promise.all([
        classeService.getByEtab(id_etab),
        dashboardService.getStats(id_etab),
        bulletinService.getBulletinsByEtab(id_etab, id_classe || undefined, id_examen || undefined),
      ]);
      setClasses(cls || []);
      if (st.success) setStats(st.stats);
      setBulletins(bl.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les donnees de cet etablissement');
    } finally {
      setLoading(false);
    }
  };

  // Charge le classement des etablissements des qu'un examen est choisi
  // (fonctionne independamment de l'etablissement selectionne plus haut)
  useEffect(() => {
    chargerClassement(idExamen, nomClasseFiltre);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idExamen]);

  const chargerClassement = async (id_examen, nom_classe) => {
    setClassementError('');
    setClassementLoading(true);
    try {
      const data = await bulletinService.getClassement(id_examen || undefined, nom_classe || undefined);
      if (data.success) {
        setClassement(data.data || []);
        setClassementExamen(data.examen || null);
      } else {
        setClassementError(data.message || 'Impossible de charger le classement');
      }
    } catch (err) {
      setClassementError(err.response?.data?.message || 'Impossible de charger le classement');
    } finally {
      setClassementLoading(false);
    }
  };

  const etabActuel = etabs.find((e) => String(e.id_etab) === String(selected));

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

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Administrateur</span>
          <h2>Vue globale</h2>
          <p className="page-subtitle">
            Choisissez un etablissement pour consulter ses statistiques et la revue de ses bulletins.
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="panel form-panel">
        <div className="form-grid">
          <div className="form-group">
            <label>Etablissement</label>
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">-- Choisir un etablissement --</option>
              {etabs.map((et) => (
                <option key={et.id_etab} value={et.id_etab}>{et.nom_etab} (n° {et.id_etab})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Classe</label>
            <select value={idClasse} onChange={(e) => setIdClasse(e.target.value)} disabled={!selected}>
              <option value="">Toutes les classes</option>
              {classes.map((c) => (
                <option key={c.id_classe} value={c.id_classe}>{c.nom_classe}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Examen</label>
            <select value={idExamen} onChange={(e) => setIdExamen(e.target.value)}>
              <option value="">Examen le plus recent</option>
              {examens.map((ex) => (
                <option key={ex.id_examen} value={ex.id_examen}>{ex.nom_examen} ({ex.annee_scolaire})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!selected && (
        <div className="empty-state">Selectionnez un etablissement ci-dessus pour afficher ses donnees.</div>
      )}

      <div className="panel" style={{ marginTop: '24px' }}>
        <h3>Classement des etablissements</h3>
        <p style={{ marginTop: '4px', marginBottom: '14px' }}>
          {classementExamen
            ? `Moyenne generale par etablissement pour l'examen "${classementExamen.nom_examen}", du meilleur au moins bon.`
            : "Moyenne generale par etablissement, du meilleur au moins bon."}
        </p>
        <div className="form-grid" style={{ marginBottom: '16px' }}>
          <div className="form-group">
            <label>Filtrer par nom de classe (optionnel)</label>
            <input
              type="text"
              value={nomClasseFiltre}
              onChange={(e) => setNomClasseFiltre(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') chargerClassement(idExamen, nomClasseFiltre); }}
              placeholder='Ex: "6eme A" pour comparer cette classe entre etablissements'
            />
          </div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn-secondary" onClick={() => chargerClassement(idExamen, nomClasseFiltre)}>
              Appliquer le filtre
            </button>
          </div>
        </div>

        {classementError && <p className="error-message">{classementError}</p>}
        {classementLoading && <p className="page-subtitle">Chargement du classement...</p>}

        {!classementLoading && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Etablissement</th>
                  <th>Eleves note(e)s</th>
                  <th>Moyenne generale</th>
                </tr>
              </thead>
              <tbody>
                {(classement || []).map((c, idx) => (
                  <tr key={c.id_etab}>
                    <td className="mono">{idx + 1}{idx === 0 && c.moyenne_generale !== null ? ' 🏆' : ''}</td>
                    <td>{c.nom_etab}</td>
                    <td className="mono">{c.nb_eleves}</td>
                    <td className="mono"><strong>{c.moyenne_generale != null ? c.moyenne_generale.toFixed(2) : '-'}</strong></td>
                  </tr>
                ))}
                {(!classement || classement.length === 0) && (
                  <tr><td colSpan="4"><div className="empty-state">Aucune donnee pour cet examen.</div></td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {loading && <p className="page-subtitle">Chargement...</p>}

      {selected && !loading && (
        <>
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
              <p style={{ marginTop: '4px' }}>{etabActuel?.nom_etab}</p>
              {stats?.nb_eleves > 0 ? (
                <div className="chart-box chart-box-donut">
                  <Pie data={pieData} options={chartOptions} />
                </div>
              ) : (
                <div className="empty-state">Pas encore de donnees a afficher.</div>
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
                <div className="empty-state">Aucune classe pour le moment.</div>
              )}
            </div>
          </div>

          <div className="panel" style={{ marginTop: '24px' }}>
            <h3>Revue des bulletins</h3>
            <p style={{ marginTop: '4px', marginBottom: '14px' }}>
              {bulletins[0]?.examen ? `Examen : ${bulletins[0].examen.nom_examen}` : "Aucun examen disponible pour l'instant."}
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Matricule</th>
                    <th>Nom</th>
                    <th>Classe</th>
                    <th>Moyenne</th>
                    <th>Mention</th>
                    <th>Bulletin</th>
                  </tr>
                </thead>
                <tbody>
                  {bulletins.map((b) => {
                    const m = mention(b.moyenne);
                    return (
                      <tr key={b.eleve.id_eleve}>
                        <td className="mono">{b.eleve.matricule}</td>
                        <td>{b.eleve.nom_eleve} {b.eleve.prenom_eleve}</td>
                        <td>{b.eleve.nom_classe || '-'}</td>
                        <td className="mono">{b.moyenne != null ? Number(b.moyenne).toFixed(2) : '-'}</td>
                        <td><span className={`badge ${m.classe}`}>{m.label}</span></td>
                        <td>
                          <Link to={`/bulletin/${b.eleve.id_eleve}`} className="btn-edit">Voir</Link>
                        </td>
                      </tr>
                    );
                  })}
                  {bulletins.length === 0 && (
                    <tr><td colSpan="6"><div className="empty-state">Aucun eleve pour ce filtre.</div></td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
