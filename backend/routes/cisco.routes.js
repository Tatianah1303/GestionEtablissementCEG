// routes/cisco.routes.js
const express = require('express');
const router = express.Router();
const ciscoController = require('../controllers/cisco.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, ciscoController.getAll);
router.get('/:code_cisco', verifyToken, ciscoController.getById);
router.post('/', verifyToken, ciscoController.create);
router.put('/:code_cisco', verifyToken, ciscoController.update);
router.delete('/:code_cisco', verifyToken, ciscoController.remove);

module.exports = router;
