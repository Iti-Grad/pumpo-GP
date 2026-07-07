import { Box, Typography, Link } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useResetPassword } from '../../hooks/auth/useResetPassword.js';
import PasswordField from '../../components/ui/PasswordField.jsx';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher.jsx';
import ThemeSwitcher from '../../components/ui/ThemeSwitcher.jsx';
import { Button } from '@mui/material';

export default function ResetPassword() {
  const { t, isRTL } = useLanguage();
  const { control, handleSubmit, errors, onSubmit, token } = useResetPassword();
  const navigate = useNavigate();

  return (
    <Box dir="ltr" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>

      {/* Back to Login */}
      <Box
        onClick={() => navigate('/login')}
        sx={{
          position: 'fixed',
          top: 16,
          left: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 0.8,
          px: 1.5,
          py: 0.7,
          cursor: 'pointer',
          bgcolor: 'rgba(26, 26, 26, 0.7)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '100px',
          zIndex: 1300,
          transition: 'all 0.2s ease',
          '&:hover': {
            borderColor: 'rgba(198, 241, 53, 0.4)',
            bgcolor: 'rgba(35, 35, 35, 0.9)',
          }
        }}
      >
        <ArrowBackIcon sx={{ fontSize: '1rem', color: '#C6F135' }} />
        <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#fff', letterSpacing: 0.5 }}>
          LOGIN
        </Typography>
      </Box>

      {/* Floating Switchers */}
      <Box sx={{
        position: 'fixed',
        top: 16,
        right: 16,
        display: 'flex',
        gap: 1,
        zIndex: 1300,
      }}>
        <LanguageSwitcher />
        <ThemeSwitcher />
      </Box>

      <Box sx={{
        width: '100%',
        maxWidth: 480,
        px: { xs: 3, sm: 0 },
        direction: isRTL ? 'rtl' : 'ltr',
      }}>
        {!token ? (
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h5" color="error" sx={{ mb: 1 }}>
              {t('auth.invalid_reset_link')}
            </Typography>
            <Link component={RouterLink} to="/forgot-password" sx={{ color: 'primary.main', fontWeight: 700 }}>
              {t('auth.request_new_link')}
            </Link>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Typography variant="h4" sx={{ mb: 0.5, textAlign: 'center' }}>
              {t('auth.reset_password_title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
              {t('auth.reset_password_subtitle')}
            </Typography>

            <PasswordField
              name="password"
              control={control}
              error={errors.password}
              label={t('labels.new_password')}
            />

            <PasswordField
              name="confirmPassword"
              control={control}
              error={errors.confirmPassword}
              label={t('labels.confirm_password')}
            />

            <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3, mt: 1 }}>
              {t('buttons.reset_password')}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
