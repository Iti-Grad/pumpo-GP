import { Box } from '@mui/material';
import LandingNavbar from '../components/landing/LandingNavbar';
import LandingHero from '../components/landing/LandingHero';
import SocialProof from '../components/landing/SocialProof';
import FeatureGrid from '../components/landing/FeatureGrid';
import LandingFooter from '../components/landing/LandingFooter';

export default function Landing() {
  return (
    <Box sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', position: 'relative' }}>
      <LandingNavbar />

      <LandingHero />

      <SocialProof />

      <Box id="features">
        <FeatureGrid />
      </Box>


      <LandingFooter />
    </Box>
  );
}
