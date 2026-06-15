import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import useAuthStore from '../../store/auth/authStore';

function decodeJwtPayload(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

function getRedirectPath(role) {
  if (role === 'Admin') return null; // external redirect
  if (role === 'Coach') return '/coach/dashboard';
  return '/dashboard';
}

export default function AuthSuccess() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      toast.error(t('auth.authentication_failed'));
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    const payload = decodeJwtPayload(token);
    if (!payload) {
      toast.error(t('auth.authentication_failed'));
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    setAuth(token, payload);
    toast.success(t('auth.welcome'));

    const path = getRedirectPath(payload.role);
    setTimeout(() => {
      if (!path) {
        window.location.href = import.meta.env.VITE_ADMIN_URL || 'http://localhost:4200';
      } else {
        navigate(path);
      }
    }, 1500);
  }, [navigate, searchParams, setAuth]);

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'background.default',
      gap: 2,
    }}>
      <CircularProgress color="primary" />
      <Typography color="text.secondary">{t('auth.completing_authentication')}</Typography>
    </Box>
  );
}