// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');

// Import des routes
const authRoutes = require('./routes/auth.routes');
const ciscoRoutes = require('./routes/cisco.routes');
const zapRoutes = require('./routes/zap.routes');
const etablissementRoutes = require('./routes/etablissement.routes');
const classeRoutes = require('./routes/classe.routes');
const matiereRoutes = require('./routes/matiere.routes');
const eleveRoutes = require('./routes/eleve.routes');
const examenRoutes = require('./routes/examen.routes');
const noteRoutes = require('./routes/note.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const bulletinRoutes = require('./routes/bulletin.routes');

const app = express();

// Middlewares globaux
app.use(cors());
app.use(express.json());

// Route de test rapide pour verifier que l'API et la BD repondent
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'API et base de donnees OK' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Probleme de connexion a la base', error: err.message });
  }
});

// Branchement des routes
app.use('/api/auth', authRoutes);
app.use('/api/cisco', ciscoRoutes);
app.use('/api/zap', zapRoutes);
app.use('/api/etablissements', etablissementRoutes);
app.use('/api/classes', classeRoutes);
app.use('/api/matieres', matiereRoutes);
app.use('/api/eleves', eleveRoutes);
app.use('/api/examens', examenRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/bulletin', bulletinRoutes);

// Seeder: creer un administrateur global si absent (mot de passe via env ADMIN_PASSWORD)
const bcrypt = require('bcryptjs');
const Utilisateur = require('./models/utilisateur.model');
(async () => {
  try {
    const admin = await Utilisateur.findByRole('administrateur');
    if (!admin) {
      const mdp = process.env.ADMIN_PASSWORD || 'admin';
      const hash = await bcrypt.hash(mdp, 10);
      await Utilisateur.create({ id_etab: null, mdp_utilisateur: hash, role_utilisateur: 'administrateur' });
      console.log('Administrateur global cree (password from ADMIN_PASSWORD or default `admin`)');
    }
  } catch (err) {
    console.error('Erreur lors de la verification/creation de l\'administrateur global:', err.message);
  }
})();

// Gestion des routes non trouvees
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route non trouvee' });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur Express demarre sur http://localhost:${PORT}`);
});
