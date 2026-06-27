// src/services/authService.js
import api from './api';

export const authService = {
  async login(id_etab, role_utilisateur, mdp_utilisateur) {
    const { data } = await api.post('/auth/login', { id_etab, role_utilisateur, mdp_utilisateur });
    return data;
  },

  async register(id_etab, mdp_utilisateur, role_utilisateur) {
    const { data } = await api.post('/auth/register', { id_etab, mdp_utilisateur, role_utilisateur });
    return data;
  },

  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },
};
