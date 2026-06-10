import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { useAuthActions } from '../../store/auth/authSelectors';
import { getProfileService } from '../../services/auth.service';

export default function AuthSuccess() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuth, clearAuth } = useAuthActions();

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      toast.error(t('auth.authentication_failed'));
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    const initGoogleAuth = async () => {
      try {
        // Temporarily store token in Zustand authStore to activate Axios authorization header interceptor
        setAuth(token, null);

        // Fetch fully populated user profile details from backend
        const response = await getProfileService();
        const user = response.data.data;

        if (!user) {
          throw new Error('No user data returned from profile service');
        }

        // Store full credentials and profile information
        setAuth(token, user);
        toast.success(t('toast.welcome_back') || t('auth.welcome'));

        // Route the user based on their role
        setTimeout(() => {
          if (user.role === 'Coach' || user.role === 'Admin') {
            navigate('/coach/dashboard');
          } else {
            navigate('/dashboard');
          }
        }, 1500);

      } catch (error) {
        console.error('Google Auth callback user profile retrieval failed:', error);
        clearAuth();
        toast.error(t('auth.authentication_failed'));
        setTimeout(() => navigate('/login'), 1500);
      }
    };

    initGoogleAuth();
  }, [navigate, searchParams, setAuth, clearAuth, t]);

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