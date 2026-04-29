import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../../../shared/registerSchema';
import {
  Box, TextField, Button, Typography,
  InputAdornment, Divider, Link,
} from '@mui/material';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Link as RouterLink } from 'react-router-dom';
import SocialButtons from '../components/ui/SocialButtons';
import PasswordField from '../components/ui/PasswordField';

export default function Register() {
  const {
    control,
    handleSubmit,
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
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%', maxWidth: 480 }}>

        <Typography sx={{ color: '#C6F135', fontStyle: 'italic', fontWeight: 900, fontSize: '1.5rem', mb: 0.5 }}>
          Pumpo
        </Typography>
        <Typography variant="h4" sx={{ mb: 0.5 }}>Create Account</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Join the Pumpo community. Start your fitness journey.
        </Typography>

        {/* Name */}
        <Typography variant="caption" sx={{ color: 'text.secondary', letterSpacing: 1 }}>
          FULL NAME
        </Typography>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="John Doe"
              error={!!errors.name}
              helperText={errors.name?.message}
              sx={{ mt: 0.5, mb: 2 }}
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
          showForgot={false}
        />

        {/* Confirm Password */}
        <PasswordField
          name="confirmPassword"
          control={control}
          error={errors.confirmPassword}
          label="CONFIRM PASSWORD"
          showForgot={false}
        />

        <Button type="submit" fullWidth variant="contained" color="primary" size="large" sx={{ mb: 3, mt: 1 }}>
          CREATE ACCOUNT
        </Button>

        <Divider sx={{ mb: 3, color: 'text.secondary', fontSize: '0.7rem', letterSpacing: 2 }}>
          OR CONTINUE WITH
        </Divider>

        <SocialButtons />

        <Typography align="center" sx={{ mt: 3, fontSize: '0.9rem' }}>
          Already a member?{' '}
          <Link component={RouterLink} to="/login" sx={{ color: 'primary.main', fontWeight: 700 }}>
            Login Now
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}