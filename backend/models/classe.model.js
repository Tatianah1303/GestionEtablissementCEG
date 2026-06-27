// models/classe.model.js
const pool = require('../config/db');

const Classe = {
  async getAll(id_etab) {
    if (id_etab) {
      const { rows } = await pool.query(
        'SELECT * FROM classe WHERE id_etab = $1 ORDER BY nom_classe ASC',
        [id_etab]
      );
      return rows;
    }
    const { rows } = await pool.query('SELECT * FROM classe ORDER BY nom_classe ASC');
    return rows;
  },

  async getById(id_classe) {
    const { rows } = await pool.query('SELECT * FROM classe WHERE id_classe = $1', [id_classe]);
    return rows[0];
  },

  async create({ nom_classe, annee_scolaire, id_etab }) {
    const { rows } = await pool.query(
      'INSERT INTO classe (nom_classe, annee_scolaire, id_etab) VALUES ($1, $2, $3) RETURNING *',
      [nom_classe, annee_scolaire, id_etab]
    );
    return rows[0];
  },

  async update(id_classe, { nom_classe, annee_scolaire }) {
    const { rows } = await pool.query(
      'UPDATE classe SET nom_classe = $1, annee_scolaire = $2 WHERE id_classe = $3 RETURNING *',
      [nom_classe, annee_scolaire, id_classe]
    );
    return rows[0];
  },

  async delete(id_classe) {
    const { rows: eleves } = await pool.query('SELECT COUNT(*) FROM eleve WHERE id_classe = $1', [id_classe]);
    if (parseInt(eleves[0].count, 10) > 0) {
      throw new Error(`Impossible de supprimer : cette classe contient ${eleves[0].count} eleve(s).`);
    }
    const { rowCount } = await pool.query('DELETE FROM classe WHERE id_classe = $1', [id_classe]);
    return rowCount > 0;
  },
};

module.exports = Classe;
