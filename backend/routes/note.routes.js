// routes/note.routes.js
const express = require('express');
const router = express.Router();
const noteController = require('../controllers/note.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// Lecture (consultation) : tous les roles connectes peuvent voir les notes.
router.get('/:id_eleve/:id_examen', verifyToken, noteController.getByEleveExamen);

// Saisie : SEUL l'enseignant peut creer/modifier des notes.
// Administrateur et directeur sont en lecture seule sur les notes.
router.post('/', verifyToken, requireRole('enseignant'), noteController.saveNotes);

// Suppression d'une note individuelle : reservee a l'enseignant aussi
// (coherent avec le fait qu'il est le seul a pouvoir saisir des notes).
router.delete('/:id_note', verifyToken, requireRole('enseignant'), noteController.remove);

module.exports = router;
