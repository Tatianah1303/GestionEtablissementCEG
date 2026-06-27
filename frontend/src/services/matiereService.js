// src/services/matiereService.js
import api from './api';

export const matiereService = {
  async getAll() {
    const { data } = await api.get('/matieres');
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/matieres', payload);
    return data;
  },
  async update(id_matiere, payload) {
    const { data } = await api.put(`/matieres/${id_matiere}`, payload);
    return data;
  },
  async remove(id_matiere) {
    const { data } = await api.delete(`/matieres/${id_matiere}`);
    return data;
  },
};
