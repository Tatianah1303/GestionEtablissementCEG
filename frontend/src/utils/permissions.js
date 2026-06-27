// src/utils/permissions.js
//
// Regle des roles :
//   administrateur : CONSULTATION SEULE partout (aucune creation, modif, suppression)
//   directeur      : gere etablissements/classes/eleves/matieres/examens (pas de suppression de notes,
//                    et ne peut PAS saisir de notes - lecture seule sur les notes)
//   enseignant     : seul role autorise a saisir/modifier les notes ; peut aussi gerer les eleves

export const NAV_ITEMS = [
  { path: '/', label: 'Tableau de bord', icon: '\u2302', roles: ['administrateur', 'directeur', 'enseignant'] },
  { path: '/etablissements', label: 'Etablissements', icon: '\u2691', roles: ['administrateur', 'directeur'] },
  { path: '/classes', label: 'Classes', icon: '\u2637', roles: ['administrateur', 'directeur'] },
  { path: '/eleves', label: 'Eleves', icon: '\u2630', roles: ['administrateur', 'directeur', 'enseignant'] },
  { path: '/matieres', label: 'Matieres', icon: '\u270e', roles: ['administrateur', 'directeur'] },
  { path: '/examens', label: 'Examens', icon: '\u2756', roles: ['administrateur', 'directeur'] },
  { path: '/saisie-notes', label: 'Notes', icon: '\u2713', roles: ['administrateur', 'directeur', 'enseignant'] },
];

export function canAccess(role, path) {
  const item = NAV_ITEMS.find((i) => i.path === path);
  if (!item) return true; // pages non listees (ex: login) restent accessibles
  return item.roles.includes(role);
}

// Peut creer/modifier/supprimer etablissements, classes, matieres, examens
export function canManageStructure(role) {
  return role === 'directeur';
}

// Peut creer/modifier des eleves
export function canManageEleves(role) {
  return role === 'directeur' || role === 'enseignant';
}

// Peut supprimer un eleve
export function canDeleteEleve(role) {
  return role === 'directeur';
}

// Peut saisir/modifier des notes (SEUL l'enseignant)
export function canManageNotes(role) {
  return role === 'enseignant';
}

// Peut supprimer un etablissement/classe/matiere/examen
export function canDelete(role) {
  return role === 'directeur';
}

export function visibleNavItems(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
