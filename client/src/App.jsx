import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import MainLayout from './components/layout/MainLayout';
import { useLanguage } from './context/LanguageContext';
import { useThemeMode } from './context/ThemeContext';
import { Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';

function App() {
  const { lang, setLang } = useLanguage();
  const { mode, toggleTheme } = useThemeMode();

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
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