// src/pages/Matieres.jsx
import { useEffect, useState } from 'react';
import { matiereService } from '../services/matiereService';
import { useAuth } from '../context/AuthContext';
import { canManageStructure, canDelete } from '../utils/permissions';

const initialForm = { nom_matiere: '', coefficient: '' };

export default function Matieres() {
  const { user } = useAuth();
  const [matieres, setMatieres] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const peutGerer = canManageStructure(user?.role_utilisateur);
  const peutSupprimer = canDelete(user?.role_utilisateur);

  const charger = async () => {
    try {
      setMatieres(await matiereService.getAll());
    } catch (err) {
      setError('Impossible de charger les matieres');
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
        await matiereService.update(editingId, form);
      } else {
        await matiereService.create(form);
      }
      setForm(initialForm);
      setEditingId(null);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleEdit = (matiere) => {
    setForm({ nom_matiere: matiere.nom_matiere, coefficient: matiere.coefficient });
    setEditingId(matiere.id_matiere);
  };

  const handleCancel = () => { setEditingId(null); setForm(initialForm); };

  const handleDelete = async (id_matiere) => {
    if (!window.confirm('Confirmer la suppression de cette matiere ?')) return;
    try {
      await matiereService.remove(id_matiere);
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
          <h2>Matieres</h2>
          <p className="page-subtitle">
            {peutGerer ? 'Definissez les matieres et leurs coefficients.' : 'Consultation des matieres (lecture seule pour votre role).'}
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {peutGerer && (
        <div className="panel form-panel">
          <h3>{editingId ? 'Modifier' : 'Ajouter'} une matiere</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '14px' }}>
            <div className="form-grid">
              <div className="form-group">
                <label>Nom de la matiere</label>
                <input name="nom_matiere" value={form.nom_matiere} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Coefficient</label>
                <input type="number" step="0.5" min="0.5" name="coefficient" value={form.coefficient} onChange={handleChange} required />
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
          <thead><tr><th>Nom</th><th>Coefficient</th>{peutGerer && <th>Actions</th>}</tr></thead>
          <tbody>
            {matieres.map((matiere) => (
              <tr key={matiere.id_matiere}>
                <td>{matiere.nom_matiere}</td>
                <td>{matiere.coefficient}</td>
                {peutGerer && (
                  <td className="actions-cell">
                    <button className="btn-edit" onClick={() => handleEdit(matiere)}>Modifier</button>
                    {peutSupprimer && (
                      <button className="btn-danger" onClick={() => handleDelete(matiere.id_matiere)}>Supprimer</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!loading && matieres.length === 0 && (
              <tr><td colSpan={peutGerer ? 3 : 2}><div className="empty-state">Aucune matiere pour le moment.</div></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
