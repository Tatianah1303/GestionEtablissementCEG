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
    const estAdminGlobal = req.user.role_utilisateur === 'administrateur';
    if (!eleve || (!estAdminGlobal && eleve.id_etab !== req.user.id_etab)) {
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

// GET /api/bulletin/etablissement?id_etab=&id_classe=&id_examen=
// Retourne une liste de bulletins (eleve + notes + moyenne) pour un etablissement
exports.getBulletinsByEtab = async (req, res) => {
  try {
    const { id_etab: qIdEtab, id_classe, id_examen } = req.query;

    // autorisation : si ce n'est pas l'admin global, on verifie l'etab de l'utilisateur
    let id_etab = qIdEtab;
    if (req.user.role_utilisateur !== 'administrateur') {
      id_etab = req.user.id_etab;
    } else if (!id_etab) {
      return res.status(400).json({ success: false, message: 'id_etab requis pour la consultation globale' });
    }

    // Recuperer la liste des eleves
    let eleves = [];
    if (id_classe) {
      eleves = await Eleve.getByClasse(id_classe);
    } else {
      eleves = await Eleve.getAll(id_etab);
    }

    // Choisir l'examen cible : si non fourni, prendre le plus recent
    let examen = null;
    if (id_examen) {
      examen = await Examen.getById(id_examen);
    } else {
      const examens = await Examen.getAll();
      examen = examens && examens.length > 0 ? examens[0] : null;
    }

    const result = [];
    for (const e of eleves) {
      const notes = examen ? await Note.getByEleveExamen(e.id_eleve, examen.id_examen) : [];
      const moyenne = examen ? await Note.calculerMoyenne(e.id_eleve, examen.id_examen) : 0;
      result.push({
        eleve: {
          id_eleve: e.id_eleve,
          nom_eleve: e.nom_eleve,
          prenom_eleve: e.prenom_eleve,
          matricule: e.matricule,
          sexe: e.sexe,
          id_classe: e.id_classe,
          nom_classe: e.nom_classe || null,
        },
        examen: examen
          ? { id_examen: examen.id_examen, nom_examen: examen.nom_examen, date_examen: examen.date_examen }
          : null,
        notes,
        moyenne,
      });
    }

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bulletin/classement?id_examen=&nom_classe=
// Reserve a l'admin global : classe TOUS les etablissements par moyenne
// generale pour un examen donne, du meilleur au moins bon. Si nom_classe
// est fourni, ne compare que les eleves de cette classe (meme nom) dans
// chaque etablissement (utile pour comparer par ex. toutes les "6eme A").
exports.getClassementEtablissements = async (req, res) => {
  try {
    const { id_examen: qIdExamen, nom_classe } = req.query;

    let id_examen = qIdExamen;
    if (!id_examen) {
      const examens = await Examen.getAll();
      if (!examens || examens.length === 0) {
        return res.json({ success: true, examen: null, data: [] });
      }
      id_examen = examens[0].id_examen;
    }

    const examen = await Examen.getById(id_examen);
    if (!examen) {
      return res.status(404).json({ success: false, message: 'Examen non trouve' });
    }

    const classement = await Note.getClassementEtablissements({ id_examen, nom_classe });

    res.json({
      success: true,
      examen: { id_examen: examen.id_examen, nom_examen: examen.nom_examen, annee_scolaire: examen.annee_scolaire },
      nom_classe: nom_classe || null,
      data: classement,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
