import { Box, Typography } from '@mui/material';
import athleteImg from '../../assets/athlete.webp';
import { useLanguage } from '../../context/LanguageContext';

export default function LoginImage() {
  const { t } = useLanguage();

  return (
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
        <Typography sx={{ color: 'primary.dark', fontStyle: 'italic', fontWeight: 900, fontSize: '2rem' }}>
          Pumpo
        </Typography>
        <Typography sx={{ color: '#fff', fontWeight: 700, letterSpacing: '2px', fontSize: '0.75rem' }}>
          {t('tagline')}
        </Typography>
      </Box>
    </Box>
  );
}