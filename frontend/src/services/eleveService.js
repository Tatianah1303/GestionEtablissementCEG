// src/services/eleveService.js
import api from './api';

export const eleveService = {
  async getAll() {
    const { data } = await api.get('/eleves');
    return data;
  },
  async getById(id_eleve) {
    const { data } = await api.get(`/eleves/${id_eleve}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/eleves', payload);
    return data;
  },
  async update(id_eleve, payload) {
    const { data } = await api.put(`/eleves/${id_eleve}`, payload);
    return data;
  },
  async remove(id_eleve) {
    const { data } = await api.delete(`/eleves/${id_eleve}`);
    return data;
  },
};
