// src/services/classeService.js
import api from './api';

export const classeService = {
  async getAll() {
    const { data } = await api.get('/classes');
    return data;
  },
  async getById(id_classe) {
    const { data } = await api.get(`/classes/${id_classe}`);
    return data;
  },
  async getByEtab(id_etab) {
    const { data } = await api.get(`/classes/etablissement/${id_etab}`);
    return data;
  },
  async getEleves(id_classe) {
    const { data } = await api.get(`/classes/${id_classe}/eleves`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/classes', payload);
    return data;
  },
  async update(id_classe, payload) {
    const { data } = await api.put(`/classes/${id_classe}`, payload);
    return data;
  },
  async remove(id_classe) {
    const { data } = await api.delete(`/classes/${id_classe}`);
    return data;
  },
};
