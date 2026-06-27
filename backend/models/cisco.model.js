// models/cisco.model.js
const pool = require('../config/db');

const Cisco = {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM cisco ORDER BY code_cisco ASC');
    return rows;
  },

  async getById(code_cisco) {
    const { rows } = await pool.query('SELECT * FROM cisco WHERE code_cisco = $1', [code_cisco]);
    return rows[0];
  },

  async create({ code_cisco, nom_cisco }) {
    const { rows } = await pool.query(
      'INSERT INTO cisco (code_cisco, nom_cisco) VALUES ($1, $2) RETURNING *',
      [code_cisco, nom_cisco]
    );
    return rows[0];
  },

  async update(code_cisco, { nom_cisco }) {
    const { rows } = await pool.query(
      'UPDATE cisco SET nom_cisco = $1 WHERE code_cisco = $2 RETURNING *',
      [nom_cisco, code_cisco]
    );
    return rows[0];
  },

  async delete(code_cisco) {
    // Empecher la suppression si des ZAP y sont rattaches
    const { rows: zaps } = await pool.query('SELECT COUNT(*) FROM zap WHERE code_cisco = $1', [code_cisco]);
    if (parseInt(zaps[0].count, 10) > 0) {
      throw new Error(`Impossible de supprimer : ce CISCO est referme par ${zaps[0].count} ZAP(s).`);
    }
    const { rowCount } = await pool.query('DELETE FROM cisco WHERE code_cisco = $1', [code_cisco]);
    return rowCount > 0;
  },
};

module.exports = Cisco;
