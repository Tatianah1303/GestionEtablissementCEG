// models/matiere.model.js
const pool = require('../config/db');

const Matiere = {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM matiere ORDER BY nom_matiere ASC');
    return rows;
  },

  async getById(id_matiere) {
    const { rows } = await pool.query('SELECT * FROM matiere WHERE id_matiere = $1', [id_matiere]);
    return rows[0];
  },

  async create({ nom_matiere, coefficient }) {
    const { rows } = await pool.query(
      'INSERT INTO matiere (nom_matiere, coefficient) VALUES ($1, $2) RETURNING *',
      [nom_matiere, coefficient]
    );
    return rows[0];
  },

  async update(id_matiere, { nom_matiere, coefficient }) {
    const { rows } = await pool.query(
      'UPDATE matiere SET nom_matiere = $1, coefficient = $2 WHERE id_matiere = $3 RETURNING *',
      [nom_matiere, coefficient, id_matiere]
    );
    return rows[0];
  },

  async delete(id_matiere) {
    const { rowCount } = await pool.query('DELETE FROM matiere WHERE id_matiere = $1', [id_matiere]);
    return rowCount > 0;
  },
};

module.exports = Matiere;
