// routes/eleve.routes.js
const express = require('express');
const router = express.Router();
const eleveController = require('../controllers/eleve.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, eleveController.getAll);
router.get('/:id_eleve', verifyToken, eleveController.getById);

// Directeur et enseignant peuvent gerer les eleves. Administrateur = consultation seule.
router.post('/', verifyToken, requireRole('directeur', 'enseignant'), eleveController.create);
router.put('/:id_eleve', verifyToken, requireRole('directeur', 'enseignant'), eleveController.update);
router.delete('/:id_eleve', verifyToken, requireRole('directeur'), eleveController.remove);

module.exports = router;
