// routes/bulletin.routes.js
const express = require('express');
const router = express.Router();
const bulletinController = require('../controllers/bulletin.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// IMPORTANT : les routes "statiques" (un chemin fixe comme /etablissement/list
// ou /classement) doivent TOUJOURS etre declarees AVANT la route dynamique
// "/:id_eleve/:id_examen", sinon Express fait correspondre la route
// dynamique en premier (ex: "etablissement" serait pris comme id_eleve),
// ce qui provoque une erreur Postgres "syntaxe en entree invalide pour le
// type integer" des qu'on essaie de l'utiliser comme id.

// Agregation : bulletins par etablissement (+ filtre classe/examen)
router.get('/etablissement/list', verifyToken, bulletinController.getBulletinsByEtab);

// Classement des etablissements par moyenne generale (admin global uniquement)
router.get('/classement', verifyToken, requireRole('administrateur'), bulletinController.getClassementEtablissements);

// Bulletin individuel d'un eleve pour un examen donne
router.get('/:id_eleve/:id_examen', verifyToken, bulletinController.getBulletin);

module.exports = router;
