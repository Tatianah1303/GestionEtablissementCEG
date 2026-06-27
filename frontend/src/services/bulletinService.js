// src/services/bulletinService.js
import api from './api';

export const bulletinService = {
  async getBulletin(id_eleve, id_examen) {
    const { data } = await api.get(`/bulletin/${id_eleve}/${id_examen}`);
    return data;
  },
};
