// src/services/examenService.js
import api from './api';

export const examenService = {
  async getAll() {
    const { data } = await api.get('/examens');
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/examens', payload);
    return data;
  },
  async update(id_examen, payload) {
    const { data } = await api.put(`/examens/${id_examen}`, payload);
    return data;
  },
  async remove(id_examen) {
    const { data } = await api.delete(`/examens/${id_examen}`);
    return data;
  },
};
