import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';

export default function AuthSuccess() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      toast.error(t('auth.authentication_failed'));
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    if (localStorage.getItem('token') === token) {
      setTimeout(() => navigate('/dashboard'), 3000);
      return;
    }

    localStorage.setItem('token', token);
    toast.success(t('auth.welcome'));
    setTimeout(() => navigate('/dashboard'), 1500);
  }, [navigate, searchParams]);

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