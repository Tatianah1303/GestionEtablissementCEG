// routes/zap.routes.js
const express = require('express');
const router = express.Router();
const zapController = require('../controllers/zap.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, zapController.getAll);
router.get('/:code_zap', verifyToken, zapController.getById);
router.post('/', verifyToken, zapController.create);
router.put('/:code_zap', verifyToken, zapController.update);
router.delete('/:code_zap', verifyToken, zapController.remove);

module.exports = router;
