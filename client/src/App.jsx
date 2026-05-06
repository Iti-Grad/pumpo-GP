import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import LanguageSwitcher from './components/ui/LanguageSwitcher';
import ThemeSwitcher from './components/ui/ThemeSwitcher';

export default function App() {
  return (
    <>
      <LanguageSwitcher />
      <ThemeSwitcher />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}