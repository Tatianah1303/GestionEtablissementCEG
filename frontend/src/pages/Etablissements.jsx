// src/pages/Etablissements.jsx
import { useEffect, useState } from 'react';
import { etablissementService } from '../services/etablissementService';
import { useAuth } from '../context/AuthContext';
import { canManageStructure, canDelete } from '../utils/permissions';

const initialForm = { id_etab: '', nom_etab: '', code_cisco: '', code_zap: '' };

export default function Etablissements() {
  const { user } = useAuth();
  const [etablissements, setEtablissements] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const peutGerer = canManageStructure(user?.role_utilisateur);
  const peutSupprimer = canDelete(user?.role_utilisateur);

  const charger = async () => {
    try {
      const data = await etablissementService.getAll();
      setEtablissements(data);
    } catch (err) {
      setError('Impossible de charger les etablissements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await etablissementService.update(editingId, form);
      } else {
        await etablissementService.create(form);
      }
      setForm(initialForm);
      setEditingId(null);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleEdit = (etab) => {
    setForm({
      id_etab: etab.id_etab,
      nom_etab: etab.nom_etab,
      code_cisco: etab.code_cisco,
      code_zap: etab.code_zap,
    });
    setEditingId(etab.id_etab);
  };

  const handleCancel = () => { setEditingId(null); setForm(initialForm); };

  const handleDelete = async (id_etab) => {
    if (!window.confirm('Confirmer la suppression de cet etablissement ?')) return;
    try {
      await etablissementService.remove(id_etab);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Administration</span>
          <h2>Etablissements</h2>
          <p className="page-subtitle">
            {peutGerer ? 'Gerez la liste des etablissements scolaires.' : 'Consultation des etablissements (lecture seule pour votre role).'}
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {peutGerer && (
        <div className="panel form-panel">
          <h3>{editingId ? 'Modifier' : 'Ajouter'} un etablissement</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '14px' }}>
            <div className="form-grid">
              <div className="form-group">
                <label>Numero d'etablissement (code officiel)</label>
                <input
                  name="id_etab"
                  type="number"
                  value={form.id_etab}
                  onChange={handleChange}
                  placeholder="Ex: 326010001"
                  disabled={!!editingId}
                  required
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input name="nom_etab" value={form.nom_etab} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Code CISCO</label>
                <input name="code_cisco" value={form.code_cisco} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Code ZAP</label>
                <input name="code_zap" value={form.code_zap} onChange={handleChange} required />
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
            <tr>
              <th>Numero</th><th>Nom</th><th>CISCO</th><th>ZAP</th>
              {peutGerer && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {etablissements.map((etab) => (
              <tr key={etab.id_etab}>
                <td className="mono">{etab.id_etab}</td>
                <td>{etab.nom_etab}</td>
                <td>{etab.code_cisco}</td>
                <td>{etab.code_zap}</td>
                {peutGerer && (
                  <td className="actions-cell">
                    <button className="btn-edit" onClick={() => handleEdit(etab)}>Modifier</button>
                    {peutSupprimer && (
                      <button className="btn-danger" onClick={() => handleDelete(etab.id_etab)}>Supprimer</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!loading && etablissements.length === 0 && (
              <tr><td colSpan={peutGerer ? 5 : 4}><div className="empty-state">Aucun etablissement pour le moment.</div></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
