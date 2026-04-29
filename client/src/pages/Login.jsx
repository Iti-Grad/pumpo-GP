import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../../shared/loginSchema';
import {
  Box, TextField, Button, Typography,
  InputAdornment, Divider, Link,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Link as RouterLink } from 'react-router-dom';
import SocialButtons from '../components/ui/SocialButtons';
import PasswordField from '../components/ui/PasswordField';
import athleteImg from '../assets/athlete.webp';

export default function Login() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (data) => {
    console.log('Login data:', data);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: { xs: 'column', md: 'row' }, bgcolor: 'background.default' }}>

      {/* Image */}
      <Box sx={{
        position: 'relative',
        width: { xs: '100%', md: '60%' },
        height: { xs: '220px', md: '100vh' },
        flexShrink: 0,
        overflow: 'hidden',
        display: 'block',
      }}>
        <Box component="img" src={athleteImg} alt="athlete"
          sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', filter: 'grayscale(20%)' }}
        />
        <Box sx={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to right, rgba(0,0,0,0.3), rgba(10,10,10,0.9))',
        }} />
        <Box sx={{ position: 'absolute', bottom: 32, left: 32 }}>
          <Typography sx={{ color: '#C6F135', fontStyle: 'italic', fontWeight: 900, fontSize: '2rem' }}>
            Pumpo
          </Typography>
          <Typography sx={{ color: '#fff', fontWeight: 700, letterSpacing: '2px', fontSize: '0.75rem' }}>
            YOUR FITNESS JOURNEY STARTS HERE
          </Typography>
        </Box>
      </Box>

      {/* Form */}
      <Box sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        px: { xs: 3, sm: 6, md: 8 },
        py: { xs: 4, md: 0 },
        overflowY: 'auto',
      }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%', maxWidth: 480 }}>

          <Typography variant="h4" sx={{ mb: 0.5 }}>Welcome Back</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Sign in to your training dashboard
          </Typography>

          {/* Email */}
          <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
            EMAIL ADDRESS
          </Typography>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                placeholder="athlete@ironpulse.fit"
                error={!!errors.email}
                helperText={errors.email?.message}
                sx={{ mt: 0.5, mb: 2 }}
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

          {/* Password */}
          <PasswordField
            name="password"
            control={control}
            error={errors.password}
            label="PASSWORD"
            showForgot={true}
          />

          <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3, mt: 1 }}>
            LOGIN NOW
          </Button>

          <Divider sx={{ mb: 3, color: 'text.secondary', fontSize: '0.7rem', letterSpacing: 2 }}>
            OR CONTINUE WITH
          </Divider>

          <SocialButtons />

          <Typography align="center" sx={{ mt: 3, fontSize: '0.9rem' }}>
            New to the Pumpo?{' '}
            <Link component={RouterLink} to="/register" sx={{ color: 'primary.main', fontWeight: 700 }}>
              Create Account
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}