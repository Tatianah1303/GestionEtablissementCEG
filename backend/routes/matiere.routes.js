// routes/matiere.routes.js
const express = require('express');
const router = express.Router();
const matiereController = require('../controllers/matiere.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, matiereController.getAll);
router.get('/:id_matiere', verifyToken, matiereController.getById);

router.post('/', verifyToken, requireRole('directeur'), matiereController.create);
router.put('/:id_matiere', verifyToken, requireRole('directeur'), matiereController.update);
router.delete('/:id_matiere', verifyToken, requireRole('directeur'), matiereController.remove);

module.exports = router;
