import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing/Landing.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import Community from './pages/Shared/Community.jsx';
import Connections from './pages/Shared/Connections.jsx';
import { Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import VerifyEmail from './pages/Auth/VerifyEmail.jsx';
import ForgotPassword from './pages/Auth/ForgotPassword.jsx';
import ResetPassword from './pages/Auth/ResetPassword.jsx';
import AuthSuccess from './pages/Auth/AuthSuccess.jsx';
import PaymentSuccess from './pages/Shared/PaymentSuccess.jsx';
import { getToastConfig } from './theme/toastConfig.js';
import { useThemeMode } from './context/ThemeContext.jsx';

import CoachDashboard from './pages/CoachDashboard/index.jsx';
import Overview from './pages/CoachDashboard/Overview.jsx';
import Clients from './pages/CoachDashboard/Clients.jsx';
import Workouts from './pages/CoachDashboard/Workouts.jsx';
import Nutrition from './pages/CoachDashboard/Nutrition.jsx';
import CheckIns from './pages/CoachDashboard/CheckIns.jsx';
import ClientProfile from './pages/CoachDashboard/ClientProfile.jsx';
import Reports from './pages/CoachDashboard/Reports.jsx';
import Payments from './pages/CoachDashboard/Payments.jsx';
import CoachPaymentDetails from './pages/CoachDashboard/CoachPaymentDetails.jsx';
import Packages from './pages/CoachDashboard/Packages.jsx';
import Logs from './pages/CoachDashboard/Logs.jsx';
import CoachProfile from './pages/CoachDashboard/CoachProfile.jsx';

import CoachesPage from './pages/Landing/CoachesPage.jsx';
import CoachDetailsPage from './pages/Landing/CoachDetailsPage.jsx';
import ForceDarkTheme from './components/landing/ForceDarkTheme.jsx';

import Unauthorized from './pages/Auth/Unauthorized.jsx';
import NotFound from './pages/Auth/NotFound.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import CustomerDashboard from './pages/CustomerDashboard/index.jsx';
import CustomerOverview from './pages/CustomerDashboard/CustomerOverview.jsx';
import CustomerWorkouts from './pages/CustomerDashboard/CustomerWorkouts.jsx';
import CustomerNutrition from './pages/CustomerDashboard/CustomerNutrition.jsx';
import CustomerProgress from './pages/CustomerDashboard/CustomerProgress.jsx';
import CustomerAnalytics from './pages/CustomerDashboard/CustomerAnalytics.jsx';
import CustomerProfile from './pages/CustomerDashboard/CustomerProfile.jsx';
import CustomerPayments from './pages/CustomerDashboard/CustomerPayments.jsx';
import CustomerCheckIn from './pages/CustomerDashboard/CustomerCheckIn.jsx';
import Support from './pages/Shared/Support.jsx';
import Settings from './pages/Shared/Settings.jsx';
import CustomerPaymentDetails from './pages/CustomerDashboard/CustomerPaymentDetails.jsx';
import Analysis from './pages/CoachDashboard/Analysis.jsx';

function App() {
  const { mode } = useThemeMode();

  return (
    <>
      <Toaster {...getToastConfig(mode === 'dark')} />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/landing" />} />
        <Route path="/landing" element={<ForceDarkTheme><Landing /></ForceDarkTheme>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth-success" element={<AuthSuccess />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/community" element={<Community />} />

        {/* Coaches Pages */}
        <Route path="/coaches" element={<ForceDarkTheme><CoachesPage /></ForceDarkTheme>} />
        <Route path="/coaches/:id" element={<ForceDarkTheme><CoachDetailsPage /></ForceDarkTheme>} />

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
          <Route path="clients/:id" element={<ClientProfile />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="check-ins" element={<CheckIns />} />
          <Route path="check-ins/:clientId" element={<CheckIns />} />
          <Route path="reports" element={<Reports />} />
          <Route path="payments" element={<Payments />} />
          <Route path="payments/:id" element={<CoachPaymentDetails />} />
          <Route path="packages" element={<Packages />} />
          <Route path="logs" element={<Logs />} />
          <Route path="profile" element={<CoachProfile />} />
          <Route path="support" element={<Support />} />
          <Route path="settings" element={<Settings />} />
          <Route path="analysis" element={<Analysis />} />
        </Route>

        {/* Customer Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Customer']}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="overview" />} />
          <Route path="overview" element={<CustomerOverview />} />
          <Route path="workouts" element={<CustomerWorkouts />} />
          <Route path="nutrition" element={<CustomerNutrition />} />
          <Route path="progress" element={<CustomerProgress />} />
          <Route path="analytics" element={<CustomerAnalytics />} />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="payments" element={<CustomerPayments />} />
          <Route path="checkin" element={<CustomerCheckIn />} />
          <Route path="support" element={<Support />} />
          <Route path="settings" element={<Settings />} />
          <Route path="payments/:id" element={<CustomerPaymentDetails />} />
        </Route>
        <Route
          path="/community"
          element={
            <ProtectedRoute allowedRoles={['Customer', 'Coach', 'Admin']}>
              <Community />
            </ProtectedRoute>
          }
        />
        <Route
          path="/connections"
          element={
            <ProtectedRoute allowedRoles={['Customer', 'Coach', 'Admin']}>
              <Connections />
            </ProtectedRoute>
          }
        />
        {/* fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;