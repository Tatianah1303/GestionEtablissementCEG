// controllers/examen.controller.js
const Examen = require('../models/examen.model');

exports.getAll = async (req, res) => {
  try {
    res.json(await Examen.getAll());
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const examen = await Examen.getById(req.params.id_examen);
    if (!examen) return res.status(404).json({ success: false, message: 'Examen non trouve' });
    res.json(examen);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom_examen, date_examen, annee_scolaire } = req.body;
    if (!nom_examen || !date_examen || !annee_scolaire) {
      return res.status(400).json({ success: false, message: 'Champs requis manquants' });
    }
    const examen = await Examen.create({ nom_examen, date_examen, annee_scolaire });
    res.status(201).json({ success: true, data: examen });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const examen = await Examen.update(req.params.id_examen, req.body);
    if (!examen) return res.status(404).json({ success: false, message: 'Examen non trouve' });
    res.json({ success: true, data: examen });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Examen.delete(req.params.id_examen);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
