// routes/examen.routes.js
const express = require('express');
const router = express.Router();
const examenController = require('../controllers/examen.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, examenController.getAll);
router.get('/:id_examen', verifyToken, examenController.getById);

router.post('/', verifyToken, requireRole('directeur'), examenController.create);
router.put('/:id_examen', verifyToken, requireRole('directeur'), examenController.update);
router.delete('/:id_examen', verifyToken, requireRole('directeur'), examenController.remove);

module.exports = router;
