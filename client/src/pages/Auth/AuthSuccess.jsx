import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import useAuthStore from '../../store/auth/authStore';
import API from '../../services/api';
import { decodeJwtPayload } from '../../utils/jwt';

function getRedirectPath(role) {
  if (role === 'Admin') return null;
  if (role === 'Coach') return '/coach/dashboard';
  return '/dashboard';
}

export default function AuthSuccess() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    const finishAuth = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get('token');

        if (urlToken) {
          const payload = decodeJwtPayload(urlToken);
          if (payload) {
            setAuth(urlToken, payload);
          }
        }

        const res = await API.get('/auth/current-user');
        const { accessToken, user } = res.data.data;
        const finalToken = accessToken || urlToken;

        const payload = decodeJwtPayload(finalToken);
        if (!payload) {
          throw new Error('Invalid token');
        }

        setAuth(finalToken, user || payload);
        toast.success(t('auth.welcome'));

        const path = getRedirectPath(payload.role);
        setTimeout(() => {
          if (!path) {
            const adminUrl = import.meta.env.VITE_ADMIN_URL || 'http://localhost:4200';
            window.location.href = `${adminUrl}?token=${accessToken}`;
          } else {
            navigate(path, { replace: true }); // keep the token out of the browser history
          }
        }, 1500);
      } catch {
        toast.error(t('auth.authentication_failed'));
        setTimeout(() => navigate('/login', { replace: true }), 1500);
      }
    };

    finishAuth();
  }, [navigate, setAuth, t]);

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
