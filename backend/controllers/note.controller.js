// controllers/note.controller.js
const Note = require('../models/note.model');
const Eleve = require('../models/eleve.model');

// GET /api/notes/:id_eleve/:id_examen -> notes d'un eleve pour un examen
exports.getByEleveExamen = async (req, res) => {
  try {
    const { id_eleve, id_examen } = req.params;
    const eleve = await Eleve.getById(id_eleve);
    if (!eleve || eleve.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }
    const notes = await Note.getByEleveExamen(id_eleve, id_examen);
    const moyenne = await Note.calculerMoyenne(id_eleve, id_examen);
    res.json({ success: true, notes, moyenne });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/notes -> saisie groupee de notes
// body attendu : { id_eleve, id_examen, notes: { "id_matiere": "valeur", ... } }
exports.saveNotes = async (req, res) => {
  try {
    const { id_eleve, id_examen, notes } = req.body;
    if (!id_eleve || !id_examen || !notes || typeof notes !== 'object') {
      return res.status(400).json({ success: false, message: 'id_eleve, id_examen et notes (objet) sont obligatoires' });
    }

    const eleve = await Eleve.getById(id_eleve);
    if (!eleve || eleve.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }

    await Note.saveNotes(id_eleve, id_examen, notes);
    const moyenne = await Note.calculerMoyenne(id_eleve, id_examen);
    await Eleve.updateMoyenne(id_eleve, moyenne);

    res.json({ success: true, message: 'Notes enregistrees', moyenne });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Note.delete(req.params.id_note);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
