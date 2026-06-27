// src/pages/SaisieNotes.jsx
import { useEffect, useState } from 'react';
import { classeService } from '../services/classeService';
import { examenService } from '../services/examenService';
import { matiereService } from '../services/matiereService';
import { noteService } from '../services/noteService';
import { useAuth } from '../context/AuthContext';
import { canManageNotes } from '../utils/permissions';

export default function SaisieNotes() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [examens, setExamens] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [idClasse, setIdClasse] = useState('');
  const [idExamen, setIdExamen] = useState('');
  const [eleves, setEleves] = useState([]);
  const [notesParEleve, setNotesParEleve] = useState({});
  const [moyennes, setMoyennes] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const peutSaisir = canManageNotes(user?.role_utilisateur);

  useEffect(() => {
    async function chargerDonnees() {
      try {
        const [classeData, examenData, matiereData] = await Promise.all([
          classeService.getAll(),
          examenService.getAll(),
          matiereService.getAll(),
        ]);
        setClasses(classeData);
        setExamens(examenData);
        setMatieres(matiereData);
      } catch (err) {
        setError('Erreur de chargement des donnees initiales');
      }
    }
    chargerDonnees();
  }, []);

  const chargerEleves = async () => {
    if (!idClasse || !idExamen) {
      setError('Choisissez une classe ET un examen avant de charger les eleves');
      return;
    }
    setError('');
    setMessage('');
    try {
      const data = await classeService.getEleves(idClasse);
      setEleves(data.eleves || []);

      // Pre-charge les notes deja saisies pour chaque eleve (si elles existent)
      const notesInitiales = {};
      const moyennesInitiales = {};
      await Promise.all(
        (data.eleves || []).map(async (eleve) => {
          try {
            const res = await noteService.getByEleveExamen(eleve.id_eleve, idExamen);
            if (res.success) {
              notesInitiales[eleve.id_eleve] = {};
              res.notes.forEach((n) => {
                notesInitiales[eleve.id_eleve][n.id_matiere] = n.note_totale;
              });
              moyennesInitiales[eleve.id_eleve] = res.moyenne;
            }
          } catch (e) {
            // pas de notes existantes, on laisse vide
          }
        })
      );
      setNotesParEleve(notesInitiales);
      setMoyennes(moyennesInitiales);
    } catch (err) {
      setError('Impossible de charger les eleves de cette classe');
    }
  };

  const handleNoteChange = (id_eleve, id_matiere, valeur) => {
    setNotesParEleve((prev) => ({
      ...prev,
      [id_eleve]: { ...prev[id_eleve], [id_matiere]: valeur },
    }));
  };

  const handleSave = async (id_eleve) => {
    if (!idExamen) {
      setError("Veuillez choisir un examen avant d'enregistrer");
      return;
    }
    setError('');
    setMessage('');
    try {
      const notes = notesParEleve[id_eleve] || {};
      const result = await noteService.saveNotes(id_eleve, idExamen, notes);
      setMoyennes((prev) => ({ ...prev, [id_eleve]: result.moyenne }));
      setMessage('Notes enregistrees avec succes.');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement des notes");
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">{user?.nom_etab || `Etablissement n°${user?.id_etab}`}</span>
          <h2>Notes</h2>
          <p className="page-subtitle">
            {peutSaisir
              ? 'Choisissez une classe et un examen, puis saisissez les notes par eleve.'
              : 'Consultation des notes (seul l\'enseignant peut les saisir ou les modifier).'}
          </p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <div className="panel form-panel">
        <div className="form-grid">
          <div className="form-group">
            <label>Classe</label>
            <select value={idClasse} onChange={(e) => setIdClasse(e.target.value)}>
              <option value="">-- Choisir une classe --</option>
              {classes.map((c) => (
                <option key={c.id_classe} value={c.id_classe}>{c.nom_classe} ({c.annee_scolaire})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Examen</label>
            <select value={idExamen} onChange={(e) => setIdExamen(e.target.value)}>
              <option value="">-- Choisir un examen --</option>
              {examens.map((ex) => (
                <option key={ex.id_examen} value={ex.id_examen}>{ex.nom_examen} ({ex.annee_scolaire})</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-actions">
          <button className="btn-primary" onClick={chargerEleves}>Charger les eleves</button>
        </div>
      </div>

      {/* Liste verticale : une carte par eleve, matieres empilees - plus lisible qu'un grand tableau large */}
      {eleves.length > 0 && (
        <div className="notes-list">
          {eleves.map((eleve) => (
            <div className="notes-card panel" key={eleve.id_eleve}>
              <div className="notes-card-header">
                <div>
                  <h3>{eleve.nom_eleve} {eleve.prenom_eleve}</h3>
                  <span className="page-subtitle">Matricule : {eleve.matricule}</span>
                </div>
                <div className="notes-card-moyenne">
                  <span className="stat-label">Moyenne</span>
                  <span className="stat-value" style={{ fontSize: '1.4rem' }}>
                    {moyennes[eleve.id_eleve] != null ? `${moyennes[eleve.id_eleve]}/20` : '-'}
                  </span>
                </div>
              </div>

              <table className="notes-card-table">
                <thead>
                  <tr><th>Matiere</th><th>Coefficient</th><th>Note / 20</th></tr>
                </thead>
                <tbody>
                  {matieres.map((m) => (
                    <tr key={m.id_matiere}>
                      <td>{m.nom_matiere}</td>
                      <td className="mono">{m.coefficient}</td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max="20"
                          step="0.25"
                          style={{ width: '90px' }}
                          disabled={!peutSaisir}
                          value={notesParEleve[eleve.id_eleve]?.[m.id_matiere] ?? ''}
                          onChange={(e) => handleNoteChange(eleve.id_eleve, m.id_matiere, e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {peutSaisir && (
                <div className="form-actions">
                  <button className="btn-primary" onClick={() => handleSave(eleve.id_eleve)}>Enregistrer</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {eleves.length === 0 && idClasse && idExamen && (
        <div className="empty-state">Aucun eleve dans cette classe, ou cliquez sur "Charger les eleves".</div>
      )}
    </div>
  );
}
