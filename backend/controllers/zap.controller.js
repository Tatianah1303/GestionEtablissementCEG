// controllers/zap.controller.js
const Zap = require('../models/zap.model');

exports.getAll = async (req, res) => {
  try {
    res.json(await Zap.getAll());
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const zap = await Zap.getById(req.params.code_zap);
    if (!zap) return res.status(404).json({ success: false, message: 'ZAP non trouve' });
    res.json(zap);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { code_zap, nom_zap, code_cisco } = req.body;
    if (!code_zap || !nom_zap || !code_cisco) {
      return res.status(400).json({ success: false, message: 'Champs manquants' });
    }
    const zap = await Zap.create({ code_zap, nom_zap, code_cisco });
    res.status(201).json({ success: true, data: zap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const zap = await Zap.update(req.params.code_zap, req.body);
    if (!zap) return res.status(404).json({ success: false, message: 'ZAP non trouve' });
    res.json({ success: true, data: zap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Zap.delete(req.params.code_zap);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
