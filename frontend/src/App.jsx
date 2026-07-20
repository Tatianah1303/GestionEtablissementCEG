// src/App.jsx
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import RoleRoute from './components/RoleRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Etablissements from './pages/Etablissements';
import Classes from './pages/Classes';
import Eleves from './pages/Eleves';
import Matieres from './pages/Matieres';
import Examens from './pages/Examens';
import SaisieNotes from './pages/SaisieNotes';
import Bulletin from './pages/Bulletin';
import AdminOverview from './pages/AdminOverview';

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<RoleRoute path="/"><Dashboard /></RoleRoute>} />
          <Route path="/etablissements" element={<RoleRoute path="/etablissements"><Etablissements /></RoleRoute>} />
          <Route path="/classes" element={<RoleRoute path="/classes"><Classes /></RoleRoute>} />
          <Route path="/eleves" element={<RoleRoute path="/eleves"><Eleves /></RoleRoute>} />
          <Route path="/matieres" element={<RoleRoute path="/matieres"><Matieres /></RoleRoute>} />
          <Route path="/examens" element={<RoleRoute path="/examens"><Examens /></RoleRoute>} />
          <Route path="/admin-overview" element={<RoleRoute path="/admin-overview"><AdminOverview /></RoleRoute>} />
          <Route path="/saisie-notes" element={<RoleRoute path="/saisie-notes"><SaisieNotes /></RoleRoute>} />
          <Route path="/bulletin/:id_eleve" element={<RoleRoute path="/eleves"><Bulletin /></RoleRoute>} />
        </Routes>
      </div>
    </div>
  );
}
