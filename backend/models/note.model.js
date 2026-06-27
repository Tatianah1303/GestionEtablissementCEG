// models/note.model.js
const pool = require('../config/db');

const Note = {
  // Recupere les notes d'un eleve pour un examen, avec le nom et le coefficient de la matiere
  async getByEleveExamen(id_eleve, id_examen) {
    const { rows } = await pool.query(
      `SELECT n.*, m.nom_matiere, m.coefficient
       FROM note n
       JOIN matiere m ON n.id_matiere = m.id_matiere
       WHERE n.id_eleve = $1 AND n.id_examen = $2
       ORDER BY m.nom_matiere ASC`,
      [id_eleve, id_examen]
    );
    return rows;
  },

  // Enregistre ou met a jour plusieurs notes en une seule transaction
  // notes = { id_matiere: note_totale, ... }
  async saveNotes(id_eleve, id_examen, notes) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      for (const [id_matiere, note_totale] of Object.entries(notes)) {
        const valeur = parseFloat(note_totale);
        if (Number.isNaN(valeur) || valeur < 0 || valeur > 20) continue;

        const existing = await client.query(
          'SELECT id_note FROM note WHERE id_eleve = $1 AND id_examen = $2 AND id_matiere = $3',
          [id_eleve, id_examen, id_matiere]
        );

        if (existing.rows.length > 0) {
          await client.query('UPDATE note SET note_totale = $1 WHERE id_note = $2', [valeur, existing.rows[0].id_note]);
        } else {
          await client.query(
            'INSERT INTO note (note_totale, id_eleve, id_examen, id_matiere) VALUES ($1, $2, $3, $4)',
            [valeur, id_eleve, id_examen, id_matiere]
          );
        }
      }

      await client.query('COMMIT');
      return true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Calcule la moyenne ponderee (/20) d'un eleve pour un examen donne
  async calculerMoyenne(id_eleve, id_examen) {
    const { rows } = await pool.query(
      `SELECT n.note_totale, m.coefficient
       FROM note n
       JOIN matiere m ON n.id_matiere = m.id_matiere
       WHERE n.id_eleve = $1 AND n.id_examen = $2`,
      [id_eleve, id_examen]
    );

    let somme = 0;
    let coefTotal = 0;
    for (const note of rows) {
      somme += parseFloat(note.note_totale) * parseFloat(note.coefficient);
      coefTotal += parseFloat(note.coefficient);
    }

    return coefTotal > 0 ? Math.round((somme / coefTotal) * 100) / 100 : 0;
  },

  async delete(id_note) {
    const { rowCount } = await pool.query('DELETE FROM note WHERE id_note = $1', [id_note]);
    return rowCount > 0;
  },
};

module.exports = Note;
