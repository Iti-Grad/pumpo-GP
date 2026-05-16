import { Box, Typography } from '@mui/material';
import { useThemeMode } from '../../context/ThemeContext';
import athleteImgDark from '../../assets/athlete.webp';
import athleteImgLight from '../../assets/athlete-light.webp';
import { Link as RouterLink } from 'react-router-dom';

export default function LoginImage() {
  const { mode } = useThemeMode();

  return (
    <Box sx={{
      position: 'relative',
      width: { xs: '100%', md: '60%' },
      height: { xs: '220px', md: '100vh' },
      flexShrink: 0,
      overflow: 'hidden',
      display: 'block',
    }}>
      <Box component="img"
        src={mode === 'dark' ? athleteImgDark : athleteImgLight}
        alt="athlete"
        sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', filter: 'grayscale(20%)' }}
      />
      <Box sx={{
        position: 'absolute', inset: 0,
        background: mode === 'dark'
          ? 'linear-gradient(to right, rgba(0,0,0,0.3), rgba(10,10,10,0.9))'
          : 'linear-gradient(to right, rgba(255,255,255,0.1), rgba(255,255,255,0.4))',
      }} />
      <Box sx={{ position: 'absolute', bottom: 32, left: 32 }}>
        <Typography
          component={RouterLink}
          to="/landing"
          sx={{
            color: 'primary.dark',
            fontStyle: 'italic',
            fontWeight: 900,
            fontSize: '2rem',
            textDecoration: 'none',
            cursor: 'pointer',
            textShadow: '0 0 20px rgba(198, 241, 53, 0.6), 0 0 40px rgba(198, 241, 53, 0.5)',
          }}
        >
          Pumpo
        </Typography>
        <Typography sx={{ color: mode === 'dark' ? '#fff' : '#111', fontWeight: 700, letterSpacing: '2px', fontSize: '0.75rem' }}>
          YOUR FITNESS JOURNEY STARTS HERE
        </Typography>
      </Box>
    </Box>
  );
}