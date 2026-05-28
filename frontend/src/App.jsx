import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home/Home';
import Submitagenda from './pages/Submitagenda/Submitagenda';
import VP_Dashboard from './pages/vp-dashboard/VP_Dashboard';
import VPDashboardHome from './pages/vp-dashboard/VPDashboardHome';
import VPManageMeetings from './pages/vp-dashboard/VPManageMeetings';
import VPNotificationHub from './pages/vp-dashboard/VPNotificationHub';
import AuthHandler from './pages/AuthHandler';
import PublicLayout from './layouts/PublicLayout';
import VpLayout from './layouts/VpLayout';
import './App.css';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/auth/handle" element={<AuthHandler />} />
        <Route path="/" element={<Home />} />
        <Route path="/submit-agenda" element={<Submitagenda />} />
      </Route>

      <Route element={<VpLayout />}>
        <Route path="/vp-dashboard" element={<VP_Dashboard />}>
          <Route index element={<VPDashboardHome />} />
          <Route path="manage-meetings" element={<VPManageMeetings />} />
          <Route path="notification" element={<VPNotificationHub />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
