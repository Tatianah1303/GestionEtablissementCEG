// src/services/dashboardService.js
import api from './api';

export const dashboardService = {
  async getStats(id_etab) {
    const url = id_etab ? `/dashboard/stats?id_etab=${id_etab}` : '/dashboard/stats';
    const { data } = await api.get(url);
    return data;
  },
};
