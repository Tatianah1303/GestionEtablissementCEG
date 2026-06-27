// src/pages/Classes.jsx
import { useEffect, useState } from 'react';
import { classeService } from '../services/classeService';
import { useAuth } from '../context/AuthContext';
import { canManageStructure, canDelete } from '../utils/permissions';

const initialForm = { nom_classe: '', annee_scolaire: '' };

export default function Classes() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const peutGerer = canManageStructure(user?.role_utilisateur);
  const peutSupprimer = canDelete(user?.role_utilisateur);

  const charger = async () => {
    try {
      const data = await classeService.getAll();
      setClasses(data);
    } catch (err) {
      setError('Impossible de charger les classes');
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
        await classeService.update(editingId, form);
      } else {
        await classeService.create(form);
      }
      setForm(initialForm);
      setEditingId(null);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleEdit = (classe) => {
    setForm({ nom_classe: classe.nom_classe, annee_scolaire: classe.annee_scolaire });
    setEditingId(classe.id_classe);
  };

  const handleCancel = () => { setEditingId(null); setForm(initialForm); };

  const handleDelete = async (id_classe) => {
    if (!window.confirm('Confirmer la suppression de cette classe ?')) return;
    try {
      await classeService.remove(id_classe);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">{user?.nom_etab || `Etablissement n°${user?.id_etab}`}</span>
          <h2>Classes</h2>
          <p className="page-subtitle">
            {peutGerer ? 'Organisez les classes par annee scolaire.' : 'Consultation des classes (lecture seule pour votre role).'}
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {peutGerer && (
        <div className="panel form-panel">
          <h3>{editingId ? 'Modifier' : 'Ajouter'} une classe</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '14px' }}>
            <div className="form-grid">
              <div className="form-group">
                <label>Nom de la classe</label>
                <input name="nom_classe" value={form.nom_classe} onChange={handleChange} placeholder="Ex: 6eme A" required />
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
          <thead>
            <tr><th>Nom</th><th>Annee scolaire</th>{peutGerer && <th>Actions</th>}</tr>
          </thead>
          <tbody>
            {classes.map((classe) => (
              <tr key={classe.id_classe}>
                <td>{classe.nom_classe}</td>
                <td>{classe.annee_scolaire}</td>
                {peutGerer && (
                  <td className="actions-cell">
                    <button className="btn-edit" onClick={() => handleEdit(classe)}>Modifier</button>
                    {peutSupprimer && (
                      <button className="btn-danger" onClick={() => handleDelete(classe.id_classe)}>Supprimer</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!loading && classes.length === 0 && (
              <tr><td colSpan={peutGerer ? 3 : 2}><div className="empty-state">Aucune classe pour le moment.</div></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
