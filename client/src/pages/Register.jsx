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
import { registerService } from '../services/auth.service';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const { t, isRTL } = useLanguage();

  const registerSchema = useMemo(() => getRegisterSchema(t), [t]);

  const {
    control,
    handleSubmit,
    trigger,
    setError,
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

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [t, trigger]);

const navigate = useNavigate();

const onSubmit = async (data) => {
  const loadingToast = toast.loading('Creating your account...');
  
  try {
    const formattedData = {
      fullName: data.name,
      username: data.email.split('@')[0] + Math.floor(Math.random() * 1000),
      email: data.email,
      password: data.password,
      confirmPassword: data.confirmPassword,
    };

    const response = await registerService(formattedData);
    
    toast.success('Registration successful! Please login.', {
      id: loadingToast,
    });

    console.log('Register success:', response.data);

    // Redirect to login after a short delay
    setTimeout(() => {
      navigate('/login');
    }, 2000);

  } catch (error) {
    const serverMessage = error.response?.data?.message || 'Registration failed';
    
    toast.error(serverMessage, {
      id: loadingToast,
    });

    if (serverMessage.toLowerCase().includes('exists')) {
      setError('email', {
        type: 'manual',
        message: serverMessage,
      });
    }
    
    console.error('Register failed:', serverMessage);
  }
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