// src/utils/chartSetup.js
// Enregistrement centralise des elements Chart.js utilises dans l'app
// (evite de repeter ChartJS.register(...) dans chaque page qui affiche un graphe).
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default ChartJS;
