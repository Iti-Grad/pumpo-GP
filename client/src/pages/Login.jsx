import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getLoginSchema } from '../../../shared/validations/login.schema.js';
import {
  Box, TextField, Button, Typography,
  InputAdornment, Divider, Link,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Link as RouterLink } from 'react-router-dom';
import SocialButtons from '../components/ui/SocialButtons';
import PasswordField from '../components/ui/PasswordField';
import LoginImage from '../components/auth/LoginImage';
import { useLanguage } from '../context/LanguageContext';
import { useMemo, useEffect } from 'react';
import { loginService } from '../services/auth.service';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { t, isRTL } = useLanguage();

  // Initialize the schema with the 't' function
  const loginSchema = useMemo(() => getLoginSchema(t), [t]);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Re-validate when language changes to update error messages
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      trigger();
    }
  }, [t, trigger]);


const navigate = useNavigate();

const onSubmit = async (data) => { 
  const loadingToast = toast.loading('Logging in...');

  try {
    const response = await loginService(data);
    
    toast.success('Welcome back!', { id: loadingToast });

    if (response.data.data?.accessToken) {
      localStorage.setItem('token', response.data.data.accessToken);
    }

    setTimeout(() => {
      navigate('/dashboard'); 
    }, 1500);

  } catch (error) {
    const serverMessage = error.response?.data?.message || 'Login failed';
    toast.error(serverMessage, { id: loadingToast });
  }
};

  return (
    <Box dir="ltr" sx={{ minHeight: '100vh', display: 'flex', flexDirection: { xs: 'column', md: 'row' }, bgcolor: 'background.default' }}>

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
            showForgot={true}
          />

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