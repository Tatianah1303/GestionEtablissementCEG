// routes/classe.routes.js
const express = require('express');
const router = express.Router();
const classeController = require('../controllers/classe.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, classeController.getAll);
router.get('/:id_classe', verifyToken, classeController.getById);
router.get('/:id_classe/eleves', verifyToken, classeController.getEleves);

// Ecriture : reservee au directeur (administrateur = consultation seule)
router.post('/', verifyToken, requireRole('directeur'), classeController.create);
router.put('/:id_classe', verifyToken, requireRole('directeur'), classeController.update);
router.delete('/:id_classe', verifyToken, requireRole('directeur'), classeController.remove);

module.exports = router;
