// models/etablissement.model.js
const pool = require('../config/db');

const Etablissement = {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM etablissement ORDER BY id_etab ASC');
    return rows;
  },

  async getById(id_etab) {
    const { rows } = await pool.query('SELECT * FROM etablissement WHERE id_etab = $1', [id_etab]);
    return rows[0];
  },

  // id_etab est fourni par l'utilisateur (code officiel reel), pas auto-genere
  async create({ id_etab, nom_etab, code_cisco, code_zap }) {
    const { rows } = await pool.query(
      `INSERT INTO etablissement (id_etab, nom_etab, code_cisco, code_zap)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id_etab, nom_etab, code_cisco, code_zap]
    );
    return rows[0];
  },

  async update(id_etab, { nom_etab, code_cisco, code_zap }) {
    const { rows } = await pool.query(
      `UPDATE etablissement
       SET nom_etab = $1, code_cisco = $2, code_zap = $3
       WHERE id_etab = $4 RETURNING *`,
      [nom_etab, code_cisco, code_zap, id_etab]
    );
    return rows[0];
  },

  async delete(id_etab) {
    const { rows: classes } = await pool.query('SELECT COUNT(*) FROM classe WHERE id_etab = $1', [id_etab]);
    if (parseInt(classes[0].count, 10) > 0) {
      throw new Error(`Impossible de supprimer : cet etablissement possede ${classes[0].count} classe(s).`);
    }
    const { rowCount } = await pool.query('DELETE FROM etablissement WHERE id_etab = $1', [id_etab]);
    return rowCount > 0;
  },
};

module.exports = Etablissement;
