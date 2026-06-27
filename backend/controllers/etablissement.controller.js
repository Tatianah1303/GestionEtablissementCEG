// controllers/etablissement.controller.js
const Etablissement = require('../models/etablissement.model');

exports.getAll = async (req, res) => {
  try {
    res.json(await Etablissement.getAll());
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const etab = await Etablissement.getById(req.params.id_etab);
    if (!etab) return res.status(404).json({ success: false, message: 'Etablissement non trouve' });
    res.json(etab);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { id_etab, nom_etab, code_cisco, code_zap } = req.body;
    if (!id_etab || !nom_etab || !code_cisco || !code_zap) {
      return res.status(400).json({ success: false, message: 'id_etab, nom_etab, code_cisco et code_zap sont obligatoires' });
    }
    const existant = await Etablissement.getById(id_etab);
    if (existant) {
      return res.status(409).json({ success: false, message: 'Ce numero d\'etablissement existe deja' });
    }
    const etab = await Etablissement.create({ id_etab, nom_etab, code_cisco, code_zap });
    res.status(201).json({ success: true, data: etab });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const etab = await Etablissement.update(req.params.id_etab, req.body);
    if (!etab) return res.status(404).json({ success: false, message: 'Etablissement non trouve' });
    res.json({ success: true, data: etab });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Etablissement.delete(req.params.id_etab);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
