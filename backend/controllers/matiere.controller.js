// controllers/matiere.controller.js
const Matiere = require('../models/matiere.model');

exports.getAll = async (req, res) => {
  try {
    res.json(await Matiere.getAll());
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const matiere = await Matiere.getById(req.params.id_matiere);
    if (!matiere) return res.status(404).json({ success: false, message: 'Matiere non trouvee' });
    res.json(matiere);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom_matiere, coefficient } = req.body;
    if (!nom_matiere || !coefficient) {
      return res.status(400).json({ success: false, message: 'nom_matiere et coefficient sont obligatoires' });
    }
    const matiere = await Matiere.create({ nom_matiere, coefficient });
    res.status(201).json({ success: true, data: matiere });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const matiere = await Matiere.update(req.params.id_matiere, req.body);
    if (!matiere) return res.status(404).json({ success: false, message: 'Matiere non trouvee' });
    res.json({ success: true, data: matiere });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Matiere.delete(req.params.id_matiere);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
