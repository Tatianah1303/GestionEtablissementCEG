// src/services/etablissementService.js
import api from './api';

export const etablissementService = {
  async getAll() {
    const { data } = await api.get('/etablissements');
    return data;
  },
  async getById(id_etab) {
    const { data } = await api.get(`/etablissements/${id_etab}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/etablissements', payload);
    return data;
  },
  async update(id_etab, payload) {
    const { data } = await api.put(`/etablissements/${id_etab}`, payload);
    return data;
  },
  async remove(id_etab) {
    const { data } = await api.delete(`/etablissements/${id_etab}`);
    return data;
  },
};
