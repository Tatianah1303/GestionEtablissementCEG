// models/examen.model.js
const pool = require('../config/db');

const Examen = {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM examen ORDER BY date_examen DESC');
    return rows;
  },

  async getById(id_examen) {
    const { rows } = await pool.query('SELECT * FROM examen WHERE id_examen = $1', [id_examen]);
    return rows[0];
  },

  async create({ nom_examen, date_examen, annee_scolaire }) {
    const { rows } = await pool.query(
      'INSERT INTO examen (nom_examen, date_examen, annee_scolaire) VALUES ($1, $2, $3) RETURNING *',
      [nom_examen, date_examen, annee_scolaire]
    );
    return rows[0];
  },

  async update(id_examen, { nom_examen, date_examen, annee_scolaire }) {
    const { rows } = await pool.query(
      'UPDATE examen SET nom_examen = $1, date_examen = $2, annee_scolaire = $3 WHERE id_examen = $4 RETURNING *',
      [nom_examen, date_examen, annee_scolaire, id_examen]
    );
    return rows[0];
  },

  async delete(id_examen) {
    const { rowCount } = await pool.query('DELETE FROM examen WHERE id_examen = $1', [id_examen]);
    return rowCount > 0;
  },
};

module.exports = Examen;
