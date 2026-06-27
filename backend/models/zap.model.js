// models/zap.model.js
const pool = require('../config/db');

const Zap = {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM zap ORDER BY code_zap ASC');
    return rows;
  },

  async getById(code_zap) {
    const { rows } = await pool.query('SELECT * FROM zap WHERE code_zap = $1', [code_zap]);
    return rows[0];
  },

  async create({ code_zap, nom_zap, code_cisco }) {
    const { rows } = await pool.query(
      'INSERT INTO zap (code_zap, nom_zap, code_cisco) VALUES ($1, $2, $3) RETURNING *',
      [code_zap, nom_zap, code_cisco]
    );
    return rows[0];
  },

  async update(code_zap, { nom_zap, code_cisco }) {
    const { rows } = await pool.query(
      'UPDATE zap SET nom_zap = $1, code_cisco = $2 WHERE code_zap = $3 RETURNING *',
      [nom_zap, code_cisco, code_zap]
    );
    return rows[0];
  },

  async delete(code_zap) {
    const { rows: etabs } = await pool.query('SELECT COUNT(*) FROM etablissement WHERE code_zap = $1', [code_zap]);
    if (parseInt(etabs[0].count, 10) > 0) {
      throw new Error(`Impossible de supprimer : ce ZAP est referme par ${etabs[0].count} etablissement(s).`);
    }
    const { rowCount } = await pool.query('DELETE FROM zap WHERE code_zap = $1', [code_zap]);
    return rowCount > 0;
  },
};

module.exports = Zap;
