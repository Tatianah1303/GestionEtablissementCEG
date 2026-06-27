// middlewares/auth.middleware.js
// Verifie la presence et la validite du token JWT dans l'en-tete Authorization

const jwt = require('jsonwebtoken');
require('dotenv').config();

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token manquant. Veuillez vous connecter.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // contient id_utilisateur, id_etab, role_utilisateur
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Token invalide ou expire.' });
  }
}

// Optionnel : restreindre une route a certains roles
function requireRole(...rolesAutorises) {
  return (req, res, next) => {
    if (!req.user || !rolesAutorises.includes(req.user.role_utilisateur)) {
      return res.status(403).json({ success: false, message: 'Acces refuse pour ce role.' });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };
