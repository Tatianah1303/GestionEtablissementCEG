// routes/bulletin.routes.js
const express = require('express');
const router = express.Router();
const bulletinController = require('../controllers/bulletin.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/:id_eleve/:id_examen', verifyToken, bulletinController.getBulletin);

module.exports = router;
