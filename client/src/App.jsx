import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import MainLayout from './components/layout/MainLayout';
import Community from './pages/Community';
import { Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import VerifyEmail from './pages/VerifyEmail';
import AuthSuccess from './pages/AuthSuccess';
import { toastConfig } from './theme/toastConfig';
import CoachDashboard from './pages/CoachDashboard/index.jsx';
import Overview from './pages/CoachDashboard/Overview.jsx';
import Clients from './pages/CoachDashboard/Clients.jsx';
import Workouts from './pages/CoachDashboard/Workouts.jsx';
import Nutrition from './pages/CoachDashboard/Nutrition.jsx';
import CheckIns from './pages/CoachDashboard/CheckIns.jsx';
import AddClient from './pages/CoachDashboard/AddClient.jsx';
import CoachesPage from './pages/CoachesPage';
import CoachDetailsPage from './pages/CoachDetailsPage';

function App() {
  return (
    <>
      <Toaster {...toastConfig} />
      <Routes>
        <Route path="/" element={<Navigate to="/landing" />} />
        <Route path="/landing" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/auth-success" element={<AuthSuccess />} />

        {/* Coaches */}
        <Route path="/coaches" element={<CoachesPage />} />
        <Route path="/coaches/:id" element={<CoachDetailsPage />} />

        {/* Coach Dashboard */}
        <Route path="/coach/dashboard" element={<CoachDashboard />}>
          <Route index element={<Navigate to="overview" />} />
          <Route path="overview" element={<Overview />} />
          <Route path="clients" element={<Clients />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="check-ins" element={<CheckIns />} />
          <Route path="clients/add" element={<AddClient />} />
        </Route>

        {/* User Dashboard */}
        <Route
          path="/dashboard"
          element={
            <MainLayout>
              <Box sx={{ p: 3 }}>
                <h2 style={{ color: 'var(--mui-palette-primary-main)' }}>Dashboard</h2>
                <p>Welcome to your Pumpo dashboard.</p>
              </Box>
            </MainLayout>
          }
        />

        <Route path="/community" element={<Community />} />
      </Routes>
    </>
  );
}

export default App;
