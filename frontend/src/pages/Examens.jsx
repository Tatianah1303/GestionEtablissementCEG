// src/pages/Examens.jsx
import { useEffect, useState } from 'react';
import { examenService } from '../services/examenService';
import { useAuth } from '../context/AuthContext';
import { canManageStructure, canDelete } from '../utils/permissions';

const initialForm = { nom_examen: '', date_examen: '', annee_scolaire: '' };

export default function Examens() {
  const { user } = useAuth();
  const [examens, setExamens] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const peutGerer = canManageStructure(user?.role_utilisateur);
  const peutSupprimer = canDelete(user?.role_utilisateur);

  const charger = async () => {
    try {
      setExamens(await examenService.getAll());
    } catch (err) {
      setError('Impossible de charger les examens');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { charger(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await examenService.update(editingId, form);
      } else {
        await examenService.create(form);
      }
      setForm(initialForm);
      setEditingId(null);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleEdit = (examen) => {
    setForm({
      nom_examen: examen.nom_examen,
      date_examen: examen.date_examen?.slice(0, 10) || '',
      annee_scolaire: examen.annee_scolaire,
    });
    setEditingId(examen.id_examen);
  };

  const handleCancel = () => { setEditingId(null); setForm(initialForm); };

  const handleDelete = async (id_examen) => {
    if (!window.confirm('Confirmer la suppression de cet examen ?')) return;
    try {
      await examenService.remove(id_examen);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Pedagogie</span>
          <h2>Examens</h2>
          <p className="page-subtitle">
            {peutGerer ? "Planifiez les sessions d'examens par annee scolaire." : 'Consultation des examens (lecture seule pour votre role).'}
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {peutGerer && (
        <div className="panel form-panel">
          <h3>{editingId ? 'Modifier' : 'Ajouter'} un examen</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '14px' }}>
            <div className="form-grid">
              <div className="form-group">
                <label>Nom de l'examen</label>
                <input name="nom_examen" value={form.nom_examen} onChange={handleChange} placeholder="Ex: Trimestre 1" required />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input type="date" name="date_examen" value={form.date_examen} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Annee scolaire</label>
                <input name="annee_scolaire" value={form.annee_scolaire} onChange={handleChange} placeholder="Ex: 2025-2026" required />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingId ? 'Mettre a jour' : 'Ajouter'}</button>
              {editingId && <button type="button" className="btn-secondary" onClick={handleCancel}>Annuler</button>}
            </div>
          </form>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>Date</th><th>Annee scolaire</th>{peutGerer && <th>Actions</th>}</tr></thead>
          <tbody>
            {examens.map((examen) => (
              <tr key={examen.id_examen}>
                <td>{examen.nom_examen}</td>
                <td>{examen.date_examen?.slice(0, 10)}</td>
                <td>{examen.annee_scolaire}</td>
                {peutGerer && (
                  <td className="actions-cell">
                    <button className="btn-edit" onClick={() => handleEdit(examen)}>Modifier</button>
                    {peutSupprimer && (
                      <button className="btn-danger" onClick={() => handleDelete(examen.id_examen)}>Supprimer</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!loading && examens.length === 0 && (
              <tr><td colSpan={peutGerer ? 4 : 3}><div className="empty-state">Aucun examen pour le moment.</div></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
