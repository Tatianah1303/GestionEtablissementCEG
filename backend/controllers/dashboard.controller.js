// controllers/dashboard.controller.js
const Eleve = require('../models/eleve.model');
const Classe = require('../models/classe.model');
const pool = require('../config/db');

// GET /api/dashboard/stats
// Renvoie les statistiques du tableau de bord pour l'etablissement de l'utilisateur connecte
exports.getStats = async (req, res) => {
  try {
    // L'administrateur global peut fournir id_etab en query pour consulter une autre etablissement
    let id_etab = req.user.id_etab;
    if (req.user.role_utilisateur === 'administrateur' && req.query.id_etab) {
      id_etab = req.query.id_etab;
    }

    const sexeStats = await Eleve.getStatsBySexe(id_etab);
    const classes = await Classe.getAll(id_etab);

    const { rows: classeRows } = await pool.query(
      `SELECT c.id_classe, c.nom_classe, COUNT(e.id_eleve) AS total_eleves
       FROM classe c
       LEFT JOIN eleve e ON e.id_classe = c.id_classe
       WHERE c.id_etab = $1
       GROUP BY c.id_classe, c.nom_classe
       ORDER BY c.nom_classe ASC`,
      [id_etab]
    );

    res.json({
      success: true,
      stats: {
        nb_classes: classes.length,
        nb_eleves: sexeStats.total,
        nb_garcons: sexeStats.garcons,
        nb_filles: sexeStats.filles,
        repartition_par_classe: classeRows.map((r) => ({
          id_classe: r.id_classe,
          nom_classe: r.nom_classe,
          total_eleves: parseInt(r.total_eleves, 10),
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
