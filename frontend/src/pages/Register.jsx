// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [id_etab, setIdEtab] = useState('');
  const [mdp_utilisateur, setMdp] = useState('');
  const [role_utilisateur, setRole] = useState('administrateur');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await register(id_etab, mdp_utilisateur, role_utilisateur);
      if (data.success) {
        setSuccess('Compte cree avec succes ! Redirection vers la connexion...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setError(data.message || 'Erreur lors de la creation du compte');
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
        <h2>Creer un compte</h2>
        <p style={{ marginBottom: '22px' }}>
          L'etablissement doit deja exister dans le systeme.
        </p>
        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label>Numero d'etablissement</label>
            <input
              type="number"
              value={id_etab}
              onChange={(e) => setIdEtab(e.target.value)}
              placeholder="Numero de votre etablissement existant"
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label>Mot de passe</label>
            <input
              type="password"
              value={mdp_utilisateur}
              onChange={(e) => setMdp(e.target.value)}
              placeholder="********"
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label>Role</label>
            <select value={role_utilisateur} onChange={(e) => setRole(e.target.value)}>
              <option value="administrateur">Administrateur</option>
              <option value="directeur">Directeur</option>
              <option value="enseignant">Enseignant</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creation...' : 'Creer le compte'}
          </button>
        </form>
        <p className="auth-footer">
          Deja un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
