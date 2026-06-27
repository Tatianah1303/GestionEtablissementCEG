// controllers/auth.controller.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Utilisateur = require('../models/utilisateur.model');
const Etablissement = require('../models/etablissement.model');
require('dotenv').config();

const SALT_ROUNDS = 10;

// POST /api/auth/register
// body: { id_etab, mdp_utilisateur, role_utilisateur }
// Un etablissement peut avoir jusqu'a 3 comptes : un administrateur, un
// directeur, un enseignant. Pas deux comptes avec le meme role.
exports.register = async (req, res) => {
  try {
    const { id_etab, mdp_utilisateur, role_utilisateur } = req.body;

    if (!id_etab || !mdp_utilisateur || !role_utilisateur) {
      return res.status(400).json({ success: false, message: 'Tous les champs sont obligatoires' });
    }

    const etab = await Etablissement.getById(id_etab);
    if (!etab) {
      return res.status(404).json({ success: false, message: "Cet etablissement n'existe pas" });
    }

    const existant = await Utilisateur.findByEtabAndRole(id_etab, role_utilisateur);
    if (existant) {
      return res.status(409).json({
        success: false,
        message: `Un compte ${role_utilisateur} existe deja pour cet etablissement`,
      });
    }

    const mdpHash = await bcrypt.hash(mdp_utilisateur, SALT_ROUNDS);
    const utilisateur = await Utilisateur.create({ id_etab, mdp_utilisateur: mdpHash, role_utilisateur });

    res.status(201).json({ success: true, message: 'Compte cree avec succes', data: utilisateur });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
// body: { id_etab, role_utilisateur, mdp_utilisateur }
// Le role est obligatoire au login car un meme etablissement peut avoir
// plusieurs comptes (administrateur / directeur / enseignant).
exports.login = async (req, res) => {
  try {
    const { id_etab, role_utilisateur, mdp_utilisateur } = req.body;

    if (!id_etab || !role_utilisateur || !mdp_utilisateur) {
      return res.status(400).json({
        success: false,
        message: "Numero d'etablissement, role et mot de passe obligatoires",
      });
    }

    const utilisateur = await Utilisateur.findByEtabAndRole(id_etab, role_utilisateur);
    if (!utilisateur) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' });
    }

    const motDePasseValide = await bcrypt.compare(mdp_utilisateur, utilisateur.mdp_utilisateur);
    if (!motDePasseValide) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects' });
    }

    const token = jwt.sign(
      {
        id_utilisateur: utilisateur.id_utilisateur,
        id_etab: utilisateur.id_etab,
        role_utilisateur: utilisateur.role_utilisateur,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    const etab = await Etablissement.getById(utilisateur.id_etab);

    res.json({
      success: true,
      message: 'Connexion reussie',
      token,
      user: {
        id_utilisateur: utilisateur.id_utilisateur,
        id_etab: utilisateur.id_etab,
        nom_etab: etab ? etab.nom_etab : null,
        role_utilisateur: utilisateur.role_utilisateur,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me -> recupere les infos de l'utilisateur connecte (via token)
exports.me = async (req, res) => {
  res.json({ success: true, user: req.user });
};
