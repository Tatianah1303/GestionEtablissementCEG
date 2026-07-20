// controllers/classe.controller.js
const Classe = require('../models/classe.model');
const Eleve = require('../models/eleve.model');

// Toutes les routes ici sont protegees par verifyToken : on utilise TOUJOURS
// req.user.id_etab (extrait du token JWT) pour filtrer les donnees, jamais
// une valeur envoyee par le frontend. Cela garantit qu'un etablissement ne
// peut jamais voir ou modifier les donnees d'un autre etablissement.

exports.getAll = async (req, res) => {
  try {
    res.json(await Classe.getAll(req.user.id_etab));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Pour l'administrateur global : lister les classes d'un etablissement donne
exports.getAllByEtab = async (req, res) => {
  try {
    const id_etab = req.params.id_etab;
    res.json(await Classe.getAll(id_etab));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const classe = await Classe.getById(req.params.id_classe);
    if (!classe || classe.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Classe non trouvee' });
    }
    res.json(classe);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Liste des eleves d'une classe (utile pour la saisie de notes / listes)
exports.getEleves = async (req, res) => {
  try {
    const classe = await Classe.getById(req.params.id_classe);
    if (!classe || classe.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Classe non trouvee' });
    }
    const eleves = await Eleve.getByClasse(req.params.id_classe);
    res.json({ success: true, eleves });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom_classe, annee_scolaire } = req.body;
    if (!nom_classe || !annee_scolaire) {
      return res.status(400).json({ success: false, message: 'Champs requis manquants' });
    }
    const classe = await Classe.create({ nom_classe, annee_scolaire, id_etab: req.user.id_etab });
    res.status(201).json({ success: true, data: classe });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const existante = await Classe.getById(req.params.id_classe);
    if (!existante || existante.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Classe non trouvee' });
    }
    const classe = await Classe.update(req.params.id_classe, req.body);
    res.json({ success: true, data: classe });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const existante = await Classe.getById(req.params.id_classe);
    if (!existante || existante.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Classe non trouvee' });
    }
    await Classe.delete(req.params.id_classe);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
