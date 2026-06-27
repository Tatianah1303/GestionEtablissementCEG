// controllers/bulletin.controller.js
const Eleve = require('../models/eleve.model');
const Examen = require('../models/examen.model');
const Note = require('../models/note.model');

// GET /api/bulletin/:id_eleve/:id_examen
// Renvoie toutes les donnees necessaires pour imprimer un bulletin :
// infos eleve, infos examen, liste des notes (avec coefficient et note
// ponderee deja calculee), et la moyenne generale.
exports.getBulletin = async (req, res) => {
  try {
    const { id_eleve, id_examen } = req.params;

    const eleve = await Eleve.getById(id_eleve);
    if (!eleve || eleve.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }

    const examen = await Examen.getById(id_examen);
    if (!examen) {
      return res.status(404).json({ success: false, message: 'Examen non trouve' });
    }

    const notes = await Note.getByEleveExamen(id_eleve, id_examen);
    const moyenne = await Note.calculerMoyenne(id_eleve, id_examen);

    const notesAvecPoints = notes.map((n) => ({
      id_matiere: n.id_matiere,
      nom_matiere: n.nom_matiere,
      coefficient: parseFloat(n.coefficient),
      note_totale: parseFloat(n.note_totale),
      note_ponderee: Math.round(parseFloat(n.note_totale) * parseFloat(n.coefficient) * 100) / 100,
    }));

    const totalCoefficients = notesAvecPoints.reduce((sum, n) => sum + n.coefficient, 0);
    const totalPoints = notesAvecPoints.reduce((sum, n) => sum + n.note_ponderee, 0);

    res.json({
      success: true,
      eleve: {
        id_eleve: eleve.id_eleve,
        nom_eleve: eleve.nom_eleve,
        prenom_eleve: eleve.prenom_eleve,
        matricule: eleve.matricule,
        sexe: eleve.sexe,
        date_naissance: eleve.date_naissance,
        nom_classe: eleve.nom_classe || null,
      },
      examen: {
        id_examen: examen.id_examen,
        nom_examen: examen.nom_examen,
        date_examen: examen.date_examen,
        annee_scolaire: examen.annee_scolaire,
      },
      notes: notesAvecPoints,
      totalCoefficients,
      totalPoints,
      moyenne,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
