// routes/etablissement.routes.js
const express = require('express');
const router = express.Router();
const etablissementController = require('../controllers/etablissement.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// Lecture libre (necessaire pour /register avant connexion)
router.get('/', etablissementController.getAll);
router.get('/:id_etab', etablissementController.getById);

// Ecriture : reservee au directeur (administrateur = consultation seule partout)
router.post('/', verifyToken, requireRole('directeur'), etablissementController.create);
router.put('/:id_etab', verifyToken, requireRole('directeur'), etablissementController.update);
router.delete('/:id_etab', verifyToken, requireRole('directeur'), etablissementController.remove);

module.exports = router;
