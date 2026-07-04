import {
  Box, TextField, Button, Typography, InputAdornment,
  Divider, Link, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import PersonOutlinedIcon  from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon   from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon   from '@mui/icons-material/PhoneOutlined';
import BadgeOutlinedIcon   from '@mui/icons-material/BadgeOutlined';
import ArrowBackIcon       from '@mui/icons-material/ArrowBack';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Controller } from 'react-hook-form';
import PasswordField       from '../../components/ui/PasswordField.jsx';
import SocialButtons       from '../../components/ui/SocialButtons.jsx';
import { useLanguage }     from '../../context/LanguageContext.jsx';
import { useRegister }     from '../../hooks/auth/useRegister.js';
import LanguageSwitcher    from '../../components/ui/LanguageSwitcher.jsx';
import ThemeSwitcher       from '../../components/ui/ThemeSwitcher.jsx';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export default function Register() {
  const { t, isRTL } = useLanguage();
  const { control, handleSubmit, errors, onSubmit } = useRegister();
  const navigate = useNavigate();

  const fieldSx = (isRTL) => ({
    mt: 0.5, mb: 2,
    '& .MuiFormHelperText-root': { textAlign: isRTL ? 'right' : 'left' },
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: { xs: 3, sm: 6 },
        py: 4,
      }}
    >
      {/* Back button */}
      <Box
        onClick={() => navigate('/landing')}
        sx={{
          position: 'fixed', top: 16, left: 16,
          display: 'flex', alignItems: 'center', gap: 0.8,
          px: 1.5, py: 0.7, cursor: 'pointer',
          bgcolor: 'rgba(26,26,26,0.7)', backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px',
          zIndex: 1300, transition: 'all 0.2s ease',
          '&:hover': { borderColor: 'rgba(198,241,53,0.4)', bgcolor: 'rgba(35,35,35,0.9)' },
        }}
      >
        <ArrowBackIcon sx={{ fontSize: '1rem', color: '#C6F135' }} />
        <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: '#fff', letterSpacing: 0.5 }}>
          HOME
        </Typography>
      </Box>

      {/* Switchers */}
      <Box sx={{ position: 'fixed', top: 16, right: 16, display: 'flex', gap: 1, zIndex: 1300 }}>
        <LanguageSwitcher />
        <ThemeSwitcher />
      </Box>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ width: '100%', maxWidth: 480, direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Logo */}
        <Typography
          component={RouterLink} to="/landing"
          sx={{
            color: 'primary.dark', fontStyle: 'italic', fontWeight: 900,
            fontSize: '2rem', mb: 0.5, textAlign: 'center',
            textDecoration: 'none', cursor: 'pointer', display: 'block',
            textShadow: '0 0 20px rgba(198,241,53,0.6), 0 0 40px rgba(198,241,53,0.5)',
          }}
        >
          Pumpo
        </Typography>
        <Typography variant="h4" sx={{ mb: 0.5, textAlign: 'center' }}>
          {t('register_title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
          {t('register_subtitle')}
        </Typography>

        {/* Role toggle */}
        <Box sx={{ mb: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
            I AM A
          </Typography>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <ToggleButtonGroup
                value={field.value}
                exclusive
                onChange={(_, val) => { if (val) field.onChange(val); }}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    fontFamily: FONT,
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    letterSpacing: 1.5,
                    px: 3, py: 0.8,
                    textTransform: 'uppercase',
                    border: '1px solid',
                    borderColor: 'divider',
                    color: 'text.disabled',
                    '&.Mui-selected': {
                      bgcolor: 'rgba(198,241,53,0.1)',
                      color: 'primary.main',
                      borderColor: 'rgba(198,241,53,0.3)',
                    },
                  },
                }}
              >
                <ToggleButton value="Customer">Customer</ToggleButton>
                <ToggleButton value="Coach">Coach</ToggleButton>
              </ToggleButtonGroup>
            )}
          />
        </Box>

        {/* Full Name */}
        <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
          {t('labels.full_name')}
        </Typography>
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder={t('placeholders.full_name')}
              error={!!errors.fullName}
              helperText={errors.fullName?.message}
              sx={fieldSx(isRTL)}
              slotProps={{ input: { endAdornment: <InputAdornment position="end"><PersonOutlinedIcon sx={{ color: 'text.secondary' }} /></InputAdornment> } }}
            />
          )}
        />

        {/* Username */}
        <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
          USERNAME
        </Typography>
        <Controller
          name="username"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="e.g. john_doe"
              error={!!errors.username}
              helperText={errors.username?.message}
              sx={fieldSx(isRTL)}
              slotProps={{ input: { endAdornment: <InputAdornment position="end"><BadgeOutlinedIcon sx={{ color: 'text.secondary' }} /></InputAdornment> } }}
            />
          )}
        />

        {/* Email */}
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
              sx={fieldSx(isRTL)}
              slotProps={{ input: { endAdornment: <InputAdornment position="end"><EmailOutlinedIcon sx={{ color: 'text.secondary' }} /></InputAdornment> } }}
            />
          )}
        />

        {/* Phone (optional) */}
        <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
          PHONE NUMBER <Typography component="span" sx={{ fontSize: '0.65rem', color: 'text.disabled' }}>(optional)</Typography>
        </Typography>
        <Controller
          name="phoneNumber"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="+1234567890"
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber?.message}
              sx={fieldSx(isRTL)}
              slotProps={{ input: { endAdornment: <InputAdornment position="end"><PhoneOutlinedIcon sx={{ color: 'text.secondary' }} /></InputAdornment> } }}
            />
          )}
        />

        {/* Password */}
        <PasswordField
          name="password"
          control={control}
          error={errors.password}
          label={t('labels.password')}
          showForgot={false}
        />

        {/* Confirm Password */}
        <PasswordField
          name="confirmPassword"
          control={control}
          error={errors.confirmPassword}
          label={t('labels.confirm_password')}
          showForgot={false}
        />

        <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3, mt: 1 }}>
          {t('buttons.create_account')}
        </Button>

        <Divider sx={{ mb: 3, color: 'text.secondary', fontSize: '0.7rem', letterSpacing: 2 }}>
          {t('auth.or_continue_with')}
        </Divider>

        <SocialButtons />

        <Typography align="center" sx={{ mt: 3, fontSize: '0.9rem' }}>
          {t('auth.already_member')}{' '}
          <Link
            component={RouterLink} to="/login"
            sx={{ color: 'primary.main', fontWeight: 700, textShadow: '0 0 20px rgba(198,241,53,0.6)' }}
          >
            {t('auth.login_now_link')}
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}