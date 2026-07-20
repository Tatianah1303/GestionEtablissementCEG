// src/services/bulletinService.js
import api from './api';

export const bulletinService = {
  async getBulletin(id_eleve, id_examen) {
    const { data } = await api.get(`/bulletin/${id_eleve}/${id_examen}`);
    return data;
  },
  async getBulletinsByEtab(id_etab, id_classe, id_examen) {
    const params = new URLSearchParams();
    if (id_etab) params.append('id_etab', id_etab);
    if (id_classe) params.append('id_classe', id_classe);
    if (id_examen) params.append('id_examen', id_examen);
    const { data } = await api.get(`/bulletin/etablissement/list?${params.toString()}`);
    return data;
  },
  // Classement de tous les etablissements par moyenne generale (admin uniquement)
  async getClassement(id_examen, nom_classe) {
    const params = new URLSearchParams();
    if (id_examen) params.append('id_examen', id_examen);
    if (nom_classe) params.append('nom_classe', nom_classe);
    const { data } = await api.get(`/bulletin/classement?${params.toString()}`);
    return data;
  },
};
