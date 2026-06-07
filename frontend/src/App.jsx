import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home/Home';
import Submitagenda from './pages/Submitagenda/Submitagenda';
import EditAgenda from './pages/Submitagenda/EditAgenda';
import MemberDashboard from './pages/MemberDashboard/MemberDashboard';
import VP_Dashboard from './pages/vp-dashboard/VP_Dashboard';
import VPDashboardHome from './pages/vp-dashboard/VPDashboardHome';
import VPMyAgendas from './pages/vp-dashboard/VPMyAgendas';
import VPReviewAgendas from './pages/vp-dashboard/VPReviewAgendas';
import VPManageMeetings from './pages/vp-dashboard/VPManageMeetings';
import VPNotificationHub from './pages/vp-dashboard/VPNotificationHub';
import VPUploadMinutes from './pages/vp-dashboard/VPUploadMinutes';
import VPSubmitAgenda from './pages/vp-dashboard/VPSubmitAgenda';
import AuthHandler from './pages/AuthHandler';
import Login from './pages/Login/Login';
import MinutesPage from './pages/Minutes/MinutesPage';
import SenateMeetingsPage from './pages/SenateMeetings/SenateMeetingsPage';
import PublicLayout from './layouts/PublicLayout';
import VpLayout from './layouts/VpLayout';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/auth/handle" element={<AuthHandler />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />
        <Route path="/minutes" element={<MinutesPage />} />
        <Route path="/senate-meetings" element={<SenateMeetingsPage />} />
        <Route element={<ProtectedRoute allowedRoles={['gs', 'senator']} />}>
          <Route path="/dashboard" element={<MemberDashboard />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['vp', 'gs', 'senator']} />}>
          <Route path="/submit-agenda" element={<Submitagenda />} />
          <Route path="/edit-agenda/:id" element={<EditAgenda />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['vp', 'admin']} />}>
        <Route element={<VpLayout />}>
          <Route path="/vp-dashboard" element={<VP_Dashboard />}>
            <Route index element={<VPDashboardHome />} />
            <Route path="my-agendas" element={<VPMyAgendas />} />
            <Route path="review-agendas" element={<VPReviewAgendas />} />
            <Route path="manage-meetings" element={<VPManageMeetings />} />
            <Route path="upload-minutes" element={<VPUploadMinutes />} />
            <Route path="notification" element={<VPNotificationHub />} />
            <Route path="submit-agenda" element={<VPSubmitAgenda />} />
            <Route
              path="edit-agenda/:id"
              element={<EditAgenda embedded returnPath="/vp-dashboard/my-agendas" />}
            />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
