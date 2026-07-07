import { Box, TextField, Button, Typography, InputAdornment, Link } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Controller } from 'react-hook-form';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useForgotPassword } from '../../hooks/auth/useForgotPassword.js';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher.jsx';
import ThemeSwitcher from '../../components/ui/ThemeSwitcher.jsx';

export default function ForgotPassword() {
  const { t, isRTL } = useLanguage();
  const { control, handleSubmit, errors, onSubmit, sent } = useForgotPassword();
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
        {sent ? (
          <Box sx={{ textAlign: 'center' }}>
            <MarkEmailReadOutlinedIcon sx={{ fontSize: 56, color: 'primary.main', mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 1 }}>
              {t('auth.check_email_title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              {t('auth.check_email_desc')}
            </Typography>
            <Link component={RouterLink} to="/login" sx={{ color: 'primary.main', fontWeight: 700 }}>
              {t('auth.back_to_login')}
            </Link>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Typography variant="h4" sx={{ mb: 0.5, textAlign: 'center' }}>
              {t('auth.forgot_password_title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
              {t('auth.forgot_password_subtitle')}
            </Typography>

            <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
              {t('labels.email')}
            </Typography>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder={t('placeholders.email')}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  sx={{
                    mt: 0.5, mb: 3,
                    '& .MuiFormHelperText-root': { textAlign: isRTL ? 'right' : 'left' }
                  }}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <EmailOutlinedIcon sx={{ color: 'text.secondary' }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />

            <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3 }}>
              {t('buttons.send_reset_link')}
            </Button>

            <Typography align="center" sx={{ fontSize: '0.9rem' }}>
              {t('auth.remember_password')}{' '}
              <Link component={RouterLink} to="/login" sx={{ color: 'primary.main', fontWeight: 700 }}>
                {t('auth.login_now_link')}
              </Link>
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
