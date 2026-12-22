import { useEffect } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

import { useAppData } from './context/AppContext.jsx';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HelpPage from './pages/HelpPage.jsx';
import HierarchyPage from './pages/HierarchyPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import PatientCardPage from './pages/PatientCardPage.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SceneLibraryPage from './pages/SceneLibraryPage.jsx';
import SessionControlPage from './pages/SessionControlPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function ThemeSync() {
  const { settings } = useAppData();

  useEffect(() => {
    const theme = settings?.theme === 'dark' ? 'dark' : 'light';

    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [settings?.theme]);

  return null;
}

function LogoutPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  return null;
}

export default function App() {
  return (
    <>
      <ThemeSync />

      <Routes>
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/logout" element={<LogoutPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />

            <Route path="patients" element={<PatientsPage />} />
            <Route path="patients/:patientId" element={<PatientCardPage />} />
            <Route
              path="patients/:patientId/hierarchy"
              element={<HierarchyPage />}
            />
            <Route
              path="patients/:patientId/reports"
              element={<ReportsPage />}
            />

            <Route path="session/:sessionId" element={<SessionControlPage />} />
            <Route path="sessions" element={<SessionsPage />} />
            <Route path="scenes" element={<SceneLibraryPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="help" element={<HelpPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/landing" replace />} />
      </Routes>
    </>
  );
}