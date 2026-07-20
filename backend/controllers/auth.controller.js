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

    // Si l'on cree un administrateur global, on n'attend pas d'id_etab
    if (role_utilisateur === 'administrateur') {
      // Verifier qu'il n'existe pas deja un administrateur global
      const existantGlobal = await Utilisateur.findByRole('administrateur');
      if (existantGlobal) {
        return res.status(409).json({ success: false, message: 'Un administrateur global existe deja' });
      }
    } else {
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
    }

    const mdpHash = await bcrypt.hash(mdp_utilisateur, SALT_ROUNDS);
    // Pour l'administrateur global, laisser id_etab null
    const utilisateur = await Utilisateur.create({ id_etab: role_utilisateur === 'administrateur' ? null : id_etab, mdp_utilisateur: mdpHash, role_utilisateur });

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
    if (!role_utilisateur || !mdp_utilisateur) {
      return res.status(400).json({ success: false, message: 'Role et mot de passe obligatoires' });
    }

    let utilisateur;
    // Si connexion de l'administrateur global, on ne require pas d'id_etab
    if (role_utilisateur === 'administrateur') {
      utilisateur = await Utilisateur.findByRole('administrateur');
    } else {
      if (!id_etab) {
        return res.status(400).json({ success: false, message: "Numero d'etablissement obligatoire pour ce role" });
      }
      utilisateur = await Utilisateur.findByEtabAndRole(id_etab, role_utilisateur);
    }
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
