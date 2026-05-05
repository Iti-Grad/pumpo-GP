import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getRegisterSchema } from '../../../shared/validations/register.schema.js';
import {
  Box, TextField, Button, Typography,
  InputAdornment, Divider, Link,
} from '@mui/material';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Link as RouterLink } from 'react-router-dom';
import SocialButtons from '../components/ui/SocialButtons';
import PasswordField from '../components/ui/PasswordField';
import { useLanguage } from '../context/LanguageContext';
import { useMemo, useEffect } from 'react';

export default function Register() {
  const { t, isRTL } = useLanguage();

  // Initialize the schema with the 't' function
  const registerSchema = useMemo(() => getRegisterSchema(t), [t]);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Re-validate when language changes to update error messages
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [t, trigger]);


  const onSubmit = (data) => {
    console.log('Register data:', data);
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'background.default',
      px: { xs: 3, sm: 6 },
      py: 4,
    }}>
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{
          width: '100%',
          maxWidth: 480,
          direction: isRTL ? 'rtl' : 'ltr',
        }}
      >
        <Typography sx={{ color: 'primary.dark', fontStyle: 'italic', fontWeight: 900, fontSize: '1.5rem', mb: 0.5, textAlign: 'center' }}>
          Pumpo
        </Typography>
        <Typography variant="h4" sx={{ mb: 0.5, textAlign: 'center' }}>
          {t('register_title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
          {t('register_subtitle')}
        </Typography>

        <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
          {t('labels.full_name')}
        </Typography>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder={t('placeholders.full_name')}
              error={!!errors.name}
              helperText={errors.name?.message}
              sx={{
                mt: 0.5,
                mb: 2,
                '& .MuiFormHelperText-root': {
                  textAlign: isRTL ? 'right' : 'left',
                }
              }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <PersonOutlinedIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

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
                mt: 0.5,
                mb: 2,
                '& .MuiFormHelperText-root': {
                  textAlign: isRTL ? 'right' : 'left',
                }
              }}
              slotProps={{
                helperText: {
                  sx: { textAlign: isRTL ? 'right' : 'left' }
                },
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
          showForgot={false}
        />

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
          <Link component={RouterLink} to="/login" sx={{ color: 'primary.main', fontWeight: 700 }}>
            {t('auth.login_now_link')}
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}