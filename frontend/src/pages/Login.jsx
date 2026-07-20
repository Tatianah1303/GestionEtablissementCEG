// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { defaultHomePath } from '../utils/permissions';

export default function Login() {
  const [id_etab, setIdEtab] = useState('');
  const [role_utilisateur, setRole] = useState('administrateur');
  const [mdp_utilisateur, setMdp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(id_etab, role_utilisateur, mdp_utilisateur);
      if (data.success) {
        navigate(defaultHomePath(data.user?.role_utilisateur || role_utilisateur));
      } else {
        setError(data.message || 'Erreur de connexion');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="dot-row">
          <span className="mark">CEG</span>
          <span className="brand-label">GestionCEG</span>
        </div>
        <h2>Connexion</h2>
        <p style={{ marginBottom: '22px' }}>
          Connectez-vous avec le numero de votre etablissement et votre role.
        </p>
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleSubmit}>
          {role_utilisateur !== 'administrateur' && (
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label>Numero d'etablissement</label>
              <input
                type="number"
                value={id_etab}
                onChange={(e) => setIdEtab(e.target.value)}
                placeholder="Ex: 326010001"
                required
              />
            </div>
          )}
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label>Role</label>
            <select value={role_utilisateur} onChange={(e) => setRole(e.target.value)}>
              <option value="administrateur">Administrateur</option>
              <option value="directeur">Directeur</option>
              <option value="enseignant">Enseignant</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label>Mot de passe</label>
            <input
              type="password"
              value={mdp_utilisateur}
              onChange={(e) => setMdp(e.target.value)}
              placeholder="********"
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p className="auth-footer">
          Pas encore de compte ? <Link to="/register">Creer un compte</Link>
        </p>
      </div>
    </div>
  );
}
