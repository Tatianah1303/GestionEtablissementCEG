// controllers/eleve.controller.js
const Eleve = require('../models/eleve.model');

// req.user.id_etab vient du token JWT : on ne fait jamais confiance a une
// valeur envoyee par le frontend pour isoler les donnees entre etablissements.

exports.getAll = async (req, res) => {
  try {
    res.json(await Eleve.getAll(req.user.id_etab));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const eleve = await Eleve.getById(req.params.id_eleve);
    if (!eleve || eleve.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }
    res.json(eleve);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom_eleve, matricule, sexe, date_naissance } = req.body;
    if (!nom_eleve || !matricule || !sexe || !date_naissance) {
      return res.status(400).json({
        success: false,
        message: 'nom_eleve, matricule, sexe et date_naissance sont obligatoires',
      });
    }

    const existant = await Eleve.getByMatricule(matricule);
    if (existant) {
      return res.status(409).json({ success: false, message: 'Ce matricule existe deja' });
    }

    const eleve = await Eleve.create({ ...req.body, id_etab: req.user.id_etab });
    res.status(201).json({ success: true, data: eleve });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const existant = await Eleve.getById(req.params.id_eleve);
    if (!existant || existant.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }
    const eleve = await Eleve.update(req.params.id_eleve, { ...req.body, id_etab: req.user.id_etab });
    res.json({ success: true, data: eleve });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const existant = await Eleve.getById(req.params.id_eleve);
    if (!existant || existant.id_etab !== req.user.id_etab) {
      return res.status(404).json({ success: false, message: 'Eleve non trouve' });
    }
    await Eleve.delete(req.params.id_eleve);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
