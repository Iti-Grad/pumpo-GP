import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import LanguageSwitcher from './components/ui/LanguageSwitcher';
import ThemeSwitcher from './components/ui/ThemeSwitcher';
import MainLayout from './layouts/MainLayout';

export default function App() {
  return (
    <>
      <LanguageSwitcher />
      <ThemeSwitcher />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <MainLayout>
            <h2 style={{ color: '#C8FF00' }}>Dashboard</h2>
          </MainLayout>
        } />
      </Routes>
    </>
  );
}