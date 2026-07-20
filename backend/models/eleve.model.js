// models/eleve.model.js
const pool = require('../config/db');

const Eleve = {
  async getAll(id_etab) {
    if (id_etab) {
      const { rows } = await pool.query(
        `SELECT e.*, c.nom_classe
         FROM eleve e
         LEFT JOIN classe c ON e.id_classe = c.id_classe
         WHERE e.id_etab = $1
         ORDER BY e.nom_eleve ASC`,
        [id_etab]
      );
      return rows;
    }
    const { rows } = await pool.query(
      `SELECT e.*, c.nom_classe
       FROM eleve e
       LEFT JOIN classe c ON e.id_classe = c.id_classe
       ORDER BY e.nom_eleve ASC`
    );
    return rows;
  },

  // Statistiques par sexe pour un etablissement donne (tableau de bord)
  async getStatsBySexe(id_etab) {
    const { rows } = await pool.query(
      `SELECT sexe, COUNT(*) AS total
       FROM eleve
       WHERE id_etab = $1
       GROUP BY sexe`,
      [id_etab]
    );
    const stats = { garcons: 0, filles: 0, total: 0 };
    for (const row of rows) {
      const total = parseInt(row.total, 10);
      if (row.sexe === 'M') stats.garcons = total;
      if (row.sexe === 'F') stats.filles = total;
      stats.total += total;
    }
    return stats;
  },

  async getById(id_eleve) {
    const { rows } = await pool.query(
      `SELECT e.*, c.nom_classe
       FROM eleve e
       LEFT JOIN classe c ON e.id_classe = c.id_classe
       WHERE e.id_eleve = $1`,
      [id_eleve]
    );
    return rows[0];
  },

  async getByMatricule(matricule) {
    const { rows } = await pool.query('SELECT * FROM eleve WHERE matricule = $1', [matricule]);
    return rows[0];
  },

  async getByClasse(id_classe) {
    const { rows } = await pool.query(
      `SELECT id_eleve, matricule, nom_eleve, prenom_eleve, date_naissance, lieu_naissance, moyenne, sexe, id_classe
       FROM eleve WHERE id_classe = $1 ORDER BY nom_eleve ASC`,
      [id_classe]
    );
    return rows;
  },

  async create(data) {
    const {
      nom_eleve, prenom_eleve, matricule, nom_pere, nom_mere, sexe,
      adresse_eleve, date_naissance, lieu_naissance, id_classe, id_etab,
    } = data;

    const { rows } = await pool.query(
      `INSERT INTO eleve
        (nom_eleve, prenom_eleve, matricule, nom_pere, nom_mere, sexe, adresse_eleve, date_naissance, lieu_naissance, id_classe, id_etab)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [nom_eleve, prenom_eleve, matricule, nom_pere, nom_mere, sexe, adresse_eleve, date_naissance, lieu_naissance, id_classe, id_etab]
    );
    return rows[0];
  },

  async update(id_eleve, data) {
    const {
      nom_eleve, prenom_eleve, matricule, nom_pere, nom_mere, sexe,
      adresse_eleve, date_naissance, lieu_naissance, id_classe, id_etab, statut,
    } = data;

    const { rows } = await pool.query(
      `UPDATE eleve SET
        nom_eleve = $1, prenom_eleve = $2, matricule = $3, nom_pere = $4, nom_mere = $5,
        sexe = $6, adresse_eleve = $7, date_naissance = $8, lieu_naissance = $9,
        id_classe = $10, id_etab = $11, statut = COALESCE($12, statut)
       WHERE id_eleve = $13
       RETURNING *`,
      [nom_eleve, prenom_eleve, matricule, nom_pere, nom_mere, sexe, adresse_eleve, date_naissance, lieu_naissance, id_classe, id_etab, statut, id_eleve]
    );
    return rows[0];
  },

  async updateMoyenne(id_eleve, moyenne) {
    await pool.query('UPDATE eleve SET moyenne = $1 WHERE id_eleve = $2', [moyenne, id_eleve]);
  },

  async delete(id_eleve) {
    const { rows: notes } = await pool.query('SELECT COUNT(*) FROM note WHERE id_eleve = $1', [id_eleve]);
    if (parseInt(notes[0].count, 10) > 0) {
      throw new Error(`Impossible de supprimer : cet eleve a ${notes[0].count} note(s) enregistree(s).`);
    }
    const { rowCount } = await pool.query('DELETE FROM eleve WHERE id_eleve = $1', [id_eleve]);
    return rowCount > 0;
  },
};

module.exports = Eleve;
