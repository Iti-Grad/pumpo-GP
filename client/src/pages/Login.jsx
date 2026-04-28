import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../../Shared/loginSchema';
import {
  Box, Grid, TextField, Button, Typography,
  InputAdornment, IconButton, Divider, Link
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Link as RouterLink } from 'react-router-dom';
import SocialButtons from '../components/SocialButtons';
import athleteImg from '../assets/athlete.jpg';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (data) => {
    console.log('Login data:', data);
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', overflow: 'hidden', bgcolor: 'background.default' }}>
        <Grid container sx={{ height: '100%' }}>

        {/* الصورة */}
        <Grid item xs={12} md={4}
            sx={{ position: 'relative', height: { xs: '280px', md: '100%' }, overflow: 'hidden' }}
        >
          <Box component="img" src={athleteImg} alt="athlete"
            sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', filter: 'grayscale(20%)' }}
          />
          <Box sx={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to right, rgba(0,0,0,0.3), rgba(10,10,10,0.9))',
          }} />
          <Box sx={{ position: 'absolute', bottom: 32, left: 32 }}>
            <Typography sx={{ color: '#C6F135', fontStyle: 'italic', fontWeight: 900, fontSize: '2rem' }}>
              IRON_PULSE
            </Typography>
            <Typography sx={{ color: '#fff', fontWeight: 700, letterSpacing: '2px', fontSize: '0.75rem' }}>
              ELITE_STATUS STARTS HERE.
            </Typography>
          </Box>
        </Grid>

        {/* الفورم */}
        <Grid item xs={12} md={8}
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', px: { xs: 3, sm: 6, md: 8 }, py: { xs: 4, md: 0 }, overflowY: 'auto' }}
        >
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
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <EmailOutlinedIcon sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />

            {/* Password */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
                PASSWORD
              </Typography>
              <Link href="#" sx={{ color: 'primary.main', fontSize: '0.75rem', textDecoration: 'none' }}>
                Forgot?
              </Link>
            </Box>
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  sx={{ mt: 0.5, mb: 3 }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword
                            ? <VisibilityIcon sx={{ color: 'text.secondary' }} />
                            : <VisibilityOffIcon sx={{ color: 'text.secondary' }} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />

            <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3 }}>
              LOGIN NOW
            </Button>

            <Divider sx={{ mb: 3, color: 'text.secondary', fontSize: '0.7rem', letterSpacing: 2 }}>
              OR CONTINUE WITH
            </Divider>

            <SocialButtons />

            <Typography align="center" sx={{ mt: 3, fontSize: '0.9rem' }}>
              New to the pulse?{' '}
              <Link component={RouterLink} to="/register" sx={{ color: 'primary.main', fontWeight: 700 }}>
                Register Athlete
              </Link>
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}