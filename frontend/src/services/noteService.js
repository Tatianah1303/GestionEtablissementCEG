// src/services/noteService.js
import api from './api';

export const noteService = {
  async getByEleveExamen(id_eleve, id_examen) {
    const { data } = await api.get(`/notes/${id_eleve}/${id_examen}`);
    return data;
  },
  async saveNotes(id_eleve, id_examen, notes) {
    const { data } = await api.post('/notes', { id_eleve, id_examen, notes });
    return data;
  },
  async remove(id_note) {
    const { data } = await api.delete(`/notes/${id_note}`);
    return data;
  },
};
