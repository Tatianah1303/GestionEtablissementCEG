// models/utilisateur.model.js
const pool = require('../config/db');

const Utilisateur = {
  // Un etablissement peut avoir plusieurs comptes (un par role), donc on
  // recherche par id_etab ET role_utilisateur pour trouver le compte exact.
  async findByEtabAndRole(id_etab, role_utilisateur) {
    const { rows } = await pool.query(
      'SELECT * FROM utilisateur WHERE id_etab = $1 AND role_utilisateur = $2',
      [id_etab, role_utilisateur]
    );
    return rows[0];
  },

  async findByEtab(id_etab) {
    const { rows } = await pool.query('SELECT * FROM utilisateur WHERE id_etab = $1', [id_etab]);
    return rows;
  },

  // Recherche d'un utilisateur par role (utile pour l'administrateur global)
  async findByRole(role_utilisateur) {
    const { rows } = await pool.query('SELECT * FROM utilisateur WHERE role_utilisateur = $1', [role_utilisateur]);
    return rows[0];
  },

  async create({ id_etab, mdp_utilisateur, role_utilisateur }) {
    const { rows } = await pool.query(
      'INSERT INTO utilisateur (id_etab, mdp_utilisateur, role_utilisateur) VALUES ($1, $2, $3) RETURNING id_utilisateur, id_etab, role_utilisateur, created_at',
      [id_etab, mdp_utilisateur, role_utilisateur]
    );
    return rows[0];
  },

  async countAdminsByEtab(id_etab) {
    const { rows } = await pool.query(
      "SELECT COUNT(*) FROM utilisateur WHERE id_etab = $1 AND role_utilisateur = 'administrateur'",
      [id_etab]
    );
    return parseInt(rows[0].count, 10);
  },
};

module.exports = Utilisateur;
