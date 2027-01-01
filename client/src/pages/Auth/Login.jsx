import { Alert, Box, TextField, Button, Typography, InputAdornment, Divider, Link } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Controller } from 'react-hook-form';
import SocialButtons from '../../components/ui/SocialButtons.jsx';
import PasswordField from '../../components/ui/PasswordField.jsx';
import LoginImage from '../../components/auth/LoginImage.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useLogin } from '../../hooks/auth/useLogin.js';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher.jsx';
import ThemeSwitcher from '../../components/ui/ThemeSwitcher.jsx';

export default function Login() {
  const { t, isRTL } = useLanguage();
  const { control, handleSubmit, errors, onSubmit, unverifiedEmail, resendVerification, isResending } = useLogin();
  const navigate = useNavigate();

  return (
    <Box dir="ltr" sx={{ minHeight: '100vh', display: 'flex', flexDirection: { xs: 'column', md: 'row' }, bgcolor: 'background.default' }}>

      {/* Back to Landing */}
      <Box
        onClick={() => navigate('/landing')}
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
          HOME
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

      <LoginImage />

      <Box sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        px: { xs: 3, sm: 6, md: 8 },
        py: { xs: 4, md: 0 },
        overflowY: 'auto',
      }}>
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{
            width: '100%',
            maxWidth: 480,
            direction: isRTL ? 'rtl' : 'ltr',
            pt: 1,
          }}
        >
          <Typography variant="h4" sx={{ mb: 0.5, textAlign: 'center' }}>
            {t('welcome_back')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
            {t('login_subtitle')}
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
                  mt: 0.5, mb: 2,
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

          <PasswordField
            name="password"
            control={control}
            error={errors.password}
            label={t('labels.password')}
            showForgot={true}
          />

          {unverifiedEmail && (
            <Alert
              severity="warning"
              sx={{ mt: 1, mb: 1 }}
              action={
                <Button color="inherit" size="small" onClick={resendVerification} disabled={isResending}>
                  {t('auth.resend_verification')}
                </Button>
              }
            >
              {t('auth.email_not_verified')}
            </Alert>
          )}

          <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3, mt: 1 }}>
            {t('buttons.login')}
          </Button>

          <Divider sx={{ mb: 3, color: 'text.secondary', fontSize: '0.7rem', letterSpacing: 2 }}>
            {t('auth.or_continue_with')}
          </Divider>

          <SocialButtons />

          <Typography align="center" sx={{ mt: 3, fontSize: '0.9rem' }}>
            {t('auth.new_to_pumpo')}{' '}
            <Link component={RouterLink} to="/register" sx={{ color: 'primary.main', fontWeight: 700 }}>
              {t('auth.create_account_link')}
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}