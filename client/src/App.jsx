import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import MainLayout from './components/layout/MainLayout';
import { Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import VerifyEmail from './pages/VerifyEmail';
import AuthSuccess from './pages/AuthSuccess';
import LanguageSwitcher from './components/ui/LanguageSwitcher';
import ThemeSwitcher from './components/ui/ThemeSwitcher';
import { toastConfig } from './theme/toastConfig';
import CoachDashboard from './pages/CoachDashboard/index';
import Overview from './pages/CoachDashboard/Overview';


function App() {

  return (
    <>
      <ThemeSwitcher />
      <LanguageSwitcher />
      <Toaster {...toastConfig} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/auth-success" element={<AuthSuccess />} />
        <Route path="/coach/dashboard" element={<CoachDashboard />}>
          <Route index element={<Navigate to="overview" />} />

        </Route>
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
      </Routes>
    </>
  );
}

export default App;