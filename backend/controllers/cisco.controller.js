// controllers/cisco.controller.js
const Cisco = require('../models/cisco.model');

exports.getAll = async (req, res) => {
  try {
    const data = await Cisco.getAll();
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const cisco = await Cisco.getById(req.params.code_cisco);
    if (!cisco) return res.status(404).json({ success: false, message: 'CISCO non trouve' });
    res.json(cisco);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { code_cisco, nom_cisco } = req.body;
    if (!code_cisco || !nom_cisco) {
      return res.status(400).json({ success: false, message: 'code_cisco et nom_cisco sont obligatoires' });
    }
    const cisco = await Cisco.create({ code_cisco, nom_cisco });
    res.status(201).json({ success: true, data: cisco });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const cisco = await Cisco.update(req.params.code_cisco, req.body);
    if (!cisco) return res.status(404).json({ success: false, message: 'CISCO non trouve' });
    res.json({ success: true, data: cisco });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await Cisco.delete(req.params.code_cisco);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
