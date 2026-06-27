// src/pages/Eleves.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eleveService } from '../services/eleveService';
import { classeService } from '../services/classeService';
import { useAuth } from '../context/AuthContext';
import { canManageEleves, canDeleteEleve } from '../utils/permissions';

const baseForm = {
  nom_eleve: '', prenom_eleve: '', matricule: '', nom_pere: '', nom_mere: '',
  sexe: 'M', adresse_eleve: '', date_naissance: '', lieu_naissance: '', id_classe: '',
};

function StatutBadge({ statut }) {
  const map = { actif: 'badge-green', transfere: 'badge-neutral', abandon: 'badge-red', diplome: 'badge-ochre' };
  return <span className={`badge ${map[statut] || 'badge-neutral'}`}>{statut}</span>;
}

export default function Eleves() {
  const { user } = useAuth();
  const [eleves, setEleves] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filtreClasse, setFiltreClasse] = useState('');
  const [form, setForm] = useState(baseForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const peutGerer = canManageEleves(user?.role_utilisateur);
  const peutSupprimer = canDeleteEleve(user?.role_utilisateur);

  const charger = async () => {
    try {
      const [eleveData, classeData] = await Promise.all([
        eleveService.getAll(),
        classeService.getAll(),
      ]);
      setEleves(eleveData);
      setClasses(classeData);
    } catch (err) {
      setError('Impossible de charger les eleves');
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
        await eleveService.update(editingId, form);
      } else {
        await eleveService.create(form);
      }
      setForm(baseForm);
      setEditingId(null);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
    }
  };

  const handleEdit = (eleve) => {
    setForm({
      nom_eleve: eleve.nom_eleve,
      prenom_eleve: eleve.prenom_eleve || '',
      matricule: eleve.matricule,
      nom_pere: eleve.nom_pere || '',
      nom_mere: eleve.nom_mere || '',
      sexe: eleve.sexe,
      adresse_eleve: eleve.adresse_eleve || '',
      date_naissance: eleve.date_naissance?.slice(0, 10) || '',
      lieu_naissance: eleve.lieu_naissance || '',
      id_classe: eleve.id_classe || '',
    });
    setEditingId(eleve.id_eleve);
  };

  const handleCancel = () => { setEditingId(null); setForm(baseForm); };

  const handleDelete = async (id_eleve) => {
    if (!window.confirm('Confirmer la suppression de cet eleve ?')) return;
    try {
      await eleveService.remove(id_eleve);
      charger();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const elevesAffiches = filtreClasse
    ? eleves.filter((e) => String(e.id_classe) === String(filtreClasse))
    : eleves;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">{user?.nom_etab || `Etablissement n°${user?.id_etab}`}</span>
          <h2>Eleves</h2>
          <p className="page-subtitle">
            {peutGerer ? 'Inscrivez et suivez les eleves de votre etablissement.' : 'Consultation des eleves (lecture seule pour votre role).'}
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {peutGerer && (
        <div className="panel form-panel">
          <h3>{editingId ? 'Modifier' : 'Ajouter'} un eleve</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '14px' }}>
            <div className="form-grid">
              <div className="form-group">
                <label>Nom</label>
                <input name="nom_eleve" value={form.nom_eleve} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Prenom</label>
                <input name="prenom_eleve" value={form.prenom_eleve} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Matricule</label>
                <input name="matricule" value={form.matricule} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Sexe</label>
                <select name="sexe" value={form.sexe} onChange={handleChange}>
                  <option value="M">Masculin</option>
                  <option value="F">Feminin</option>
                </select>
              </div>
              <div className="form-group">
                <label>Nom du pere</label>
                <input name="nom_pere" value={form.nom_pere} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Nom de la mere</label>
                <input name="nom_mere" value={form.nom_mere} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Date de naissance</label>
                <input type="date" name="date_naissance" value={form.date_naissance} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Lieu de naissance</label>
                <input name="lieu_naissance" value={form.lieu_naissance} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Adresse</label>
                <input name="adresse_eleve" value={form.adresse_eleve} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Classe</label>
                <select name="id_classe" value={form.id_classe} onChange={handleChange}>
                  <option value="">-- Aucune --</option>
                  {classes.map((c) => (
                    <option key={c.id_classe} value={c.id_classe}>{c.nom_classe} ({c.annee_scolaire})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingId ? 'Mettre a jour' : 'Ajouter'}</button>
              {editingId && <button type="button" className="btn-secondary" onClick={handleCancel}>Annuler</button>}
            </div>
          </form>
        </div>
      )}

      <div className="panel" style={{ marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink-700)', whiteSpace: 'nowrap' }}>
          Filtrer par classe
        </label>
        <select value={filtreClasse} onChange={(e) => setFiltreClasse(e.target.value)} style={{ maxWidth: '280px' }}>
          <option value="">Toutes les classes</option>
          {classes.map((c) => (
            <option key={c.id_classe} value={c.id_classe}>{c.nom_classe} ({c.annee_scolaire})</option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Matricule</th><th>Nom</th><th>Prenom</th><th>Sexe</th><th>Classe</th><th>Moyenne</th><th>Statut</th><th>Bulletin</th>{peutGerer && <th>Actions</th>}</tr>
          </thead>
          <tbody>
            {elevesAffiches.map((eleve) => (
              <tr key={eleve.id_eleve}>
                <td className="mono">{eleve.matricule}</td>
                <td>{eleve.nom_eleve}</td>
                <td>{eleve.prenom_eleve}</td>
                <td>{eleve.sexe}</td>
                <td>{eleve.nom_classe || '-'}</td>
                <td>{eleve.moyenne ?? '-'}</td>
                <td><StatutBadge statut={eleve.statut} /></td>
                <td>
                  <Link to={`/bulletin/${eleve.id_eleve}`} className="btn-edit" style={{ display: 'inline-block' }}>Voir</Link>
                </td>
                {peutGerer && (
                  <td className="actions-cell">
                    <button className="btn-edit" onClick={() => handleEdit(eleve)}>Modifier</button>
                    {peutSupprimer && (
                      <button className="btn-danger" onClick={() => handleDelete(eleve.id_eleve)}>Supprimer</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!loading && elevesAffiches.length === 0 && (
              <tr><td colSpan={peutGerer ? 9 : 8}><div className="empty-state">
                {filtreClasse ? 'Aucun eleve dans cette classe.' : 'Aucun eleve pour le moment.'}
              </div></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}