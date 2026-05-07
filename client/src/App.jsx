import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import MainLayout from './components/layout/MainLayout';
import { useLanguage } from './context/LanguageContext';
import { useThemeMode } from './context/ThemeContext';
import { Box } from '@mui/material';

function App() {
  const { lang, setLang } = useLanguage();
  const { mode, toggleTheme } = useThemeMode();

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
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
  );
}

export default App;