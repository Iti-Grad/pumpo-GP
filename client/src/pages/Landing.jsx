import { Box } from '@mui/material';
import LandingNavbar from '../components/landing/LandingNavbar';
import LandingHero from '../components/landing/LandingHero';

export default function Landing() {
  return (
    <Box sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', position: 'relative' }}>
      <LandingNavbar />

      <LandingHero />

    </Box>
  );
}
