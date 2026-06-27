// src/pages/Bulletin.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { examenService } from '../services/examenService';
import { bulletinService } from '../services/bulletinService';
import { useAuth } from '../context/AuthContext';

function mention(moyenne) {
  if (moyenne >= 16) return { label: 'Excellent', classe: 'badge-green' };
  if (moyenne >= 14) return { label: 'Tres bien', classe: 'badge-green' };
  if (moyenne >= 12) return { label: 'Bien', classe: 'badge-ochre' };
  if (moyenne >= 10) return { label: 'Passable', classe: 'badge-neutral' };
  return { label: 'Insuffisant', classe: 'badge-red' };
}

export default function Bulletin() {
  const { id_eleve } = useParams();
  const { user } = useAuth();
  const [examens, setExamens] = useState([]);
  const [idExamen, setIdExamen] = useState('');
  const [bulletin, setBulletin] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function chargerExamens() {
      try {
        const data = await examenService.getAll();
        setExamens(data);
      } catch (err) {
        setError('Impossible de charger les examens');
      }
    }
    chargerExamens();
  }, []);

  const chargerBulletin = async (id_examen) => {
    if (!id_examen) return;
    setError('');
    setLoading(true);
    try {
      const data = await bulletinService.getBulletin(id_eleve, id_examen);
      if (data.success) setBulletin(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger le bulletin');
      setBulletin(null);
    } finally {
      setLoading(false);
    }
  };

  const handleExamenChange = (e) => {
    const val = e.target.value;
    setIdExamen(val);
    chargerBulletin(val);
  };

  const handlePrint = () => window.print();

  const m = bulletin ? mention(bulletin.moyenne) : null;

  return (
    <div className="container">
      <div className="page-header no-print">
        <div>
          <span className="eyebrow">{user?.nom_etab || `Etablissement n°${user?.id_etab}`}</span>
          <h2>Bulletin</h2>
          <p className="page-subtitle">Selectionnez un examen pour generer le bulletin de l'eleve.</p>
        </div>
        <Link to="/eleves" className="btn-secondary" style={{ padding: '9px 16px' }}>&larr; Retour aux eleves</Link>
      </div>

      <div className="panel form-panel no-print">
        <div className="form-grid">
          <div className="form-group">
            <label>Examen</label>
            <select value={idExamen} onChange={handleExamenChange}>
              <option value="">-- Choisir un examen --</option>
              {examens.map((ex) => (
                <option key={ex.id_examen} value={ex.id_examen}>{ex.nom_examen} ({ex.annee_scolaire})</option>
              ))}
            </select>
          </div>
        </div>
        {bulletin && (
          <div className="form-actions">
            <button className="btn-primary" onClick={handlePrint}>Imprimer le bulletin</button>
          </div>
        )}
      </div>

      {error && <p className="error-message no-print">{error}</p>}
      {loading && <p className="page-subtitle no-print">Chargement...</p>}

      {bulletin && (
        <div className="bulletin-sheet panel">
          <div className="bulletin-header">
            <div>
              <span className="eyebrow">{user?.nom_etab || `Etablissement n°${user?.id_etab}`}</span>
              <h2>Bulletin scolaire</h2>
            </div>
            <div className="bulletin-header-right">
              <span className="page-subtitle">{bulletin.examen.nom_examen}</span>
              <span className="page-subtitle">Annee scolaire {bulletin.examen.annee_scolaire}</span>
            </div>
          </div>

          <div className="bulletin-infos">
            <div>
              <span className="eyebrow">Eleve</span>
              <div className="bulletin-info-value">{bulletin.eleve.nom_eleve} {bulletin.eleve.prenom_eleve}</div>
            </div>
            <div>
              <span className="eyebrow">Matricule</span>
              <div className="bulletin-info-value mono">{bulletin.eleve.matricule}</div>
            </div>
            <div>
              <span className="eyebrow">Classe</span>
              <div className="bulletin-info-value">{bulletin.eleve.nom_classe || '-'}</div>
            </div>
            <div>
              <span className="eyebrow">Sexe</span>
              <div className="bulletin-info-value">{bulletin.eleve.sexe}</div>
            </div>
          </div>

          <table className="bulletin-table">
            <thead>
              <tr>
                <th>Matiere</th>
                <th>Note / 20</th>
                <th>Coefficient</th>
                <th>Note &times; Coefficient</th>
              </tr>
            </thead>
            <tbody>
              {bulletin.notes.map((n) => (
                <tr key={n.id_matiere}>
                  <td>{n.nom_matiere}</td>
                  <td className="mono">{n.note_totale.toFixed(2)}</td>
                  <td className="mono">{n.coefficient}</td>
                  <td className="mono">{n.note_ponderee.toFixed(2)}</td>
                </tr>
              ))}
              {bulletin.notes.length === 0 && (
                <tr><td colSpan="4"><div className="empty-state">Aucune note saisie pour cet examen.</div></td></tr>
              )}
            </tbody>
            {bulletin.notes.length > 0 && (
              <tfoot>
                <tr className="bulletin-total-row">
                  <td><strong>Total</strong></td>
                  <td></td>
                  <td className="mono"><strong>{bulletin.totalCoefficients}</strong></td>
                  <td className="mono"><strong>{bulletin.totalPoints.toFixed(2)}</strong></td>
                </tr>
              </tfoot>
            )}
          </table>

          <div className="bulletin-resultat">
            <div>
              <span className="eyebrow">Moyenne generale</span>
              <div className="bulletin-moyenne">{bulletin.moyenne.toFixed(2)} / 20</div>
            </div>
            <div>
              <span className="eyebrow">Mention</span>
              <span className={`badge ${m.classe}`} style={{ fontSize: '0.95rem', padding: '6px 16px' }}>{m.label}</span>
            </div>
          </div>

          <div className="bulletin-signature">
            <div>
              <span className="page-subtitle">Fait le {new Date().toLocaleDateString('fr-FR')}</span>
            </div>
            <div className="bulletin-signature-line">
              <span className="page-subtitle">Signature du directeur</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
