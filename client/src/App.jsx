import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import Community from './pages/Community';
import { Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import VerifyEmail from './pages/Auth/VerifyEmail.jsx';
import AuthSuccess from './pages/Auth/AuthSuccess.jsx';
import { toastConfig } from './theme/toastConfig.js';

import CoachDashboard from './pages/CoachDashboard/index.jsx';
import Overview from './pages/CoachDashboard/Overview.jsx';
import Clients from './pages/CoachDashboard/Clients.jsx';
import Workouts from './pages/CoachDashboard/Workouts.jsx';
import Nutrition from './pages/CoachDashboard/Nutrition.jsx';
import CheckIns from './pages/CoachDashboard/CheckIns.jsx';
import AddClient from './pages/CoachDashboard/AddClient.jsx';
import ClientProfile from './pages/CoachDashboard/ClientProfile.jsx';

import CoachesPage from './pages/CoachesPage.jsx';
import CoachDetailsPage from './pages/CoachDetailsPage.jsx';

import Unauthorized from './pages/Unauthorized.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';

function App() {
  return (
    <>
      <Toaster {...toastConfig} />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/landing" />} />
        <Route path="/landing" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/auth-success" element={<AuthSuccess />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Coaches Pages */}
        <Route path="/coaches" element={<CoachesPage />} />
        <Route path="/coaches/:id" element={<CoachDetailsPage />} />

        {/* Coach Protected Routes */}
        <Route
          path="/coach/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Coach']}>
              <CoachDashboard />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="overview" />} />
          <Route path="overview" element={<Overview />} />
          <Route path="clients" element={<Clients />} />
          <Route path="clients/add" element={<AddClient />} />
          <Route path="clients/:id" element={<ClientProfile />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="check-ins" element={<CheckIns />} />
        </Route>

        {/* Customer Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Customer']}>
              <MainLayout>
                <Box sx={{ p: 3 }}>
                  <h2 style={{ color: 'var(--mui-palette-primary-main)' }}>
                    Dashboard
                  </h2>
                  <p>Welcome to your Pumpo dashboard.</p>
                </Box>
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route path="/community" element={<Community />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/landing" />} />
      </Routes>
    </>
  );
}

export default App;