import { Box } from '@mui/material';
import LandingNavbar from '../components/landing/LandingNavbar';
import LandingHero from '../components/landing/LandingHero';
import SocialProof from '../components/landing/SocialProof';
import FeatureGrid from '../components/landing/FeatureGrid';
import OnboardingSection from '../components/landing/OnboardingSection';
import WorkoutLoggingSection from '../components/landing/WorkoutLoggingSection';
import SocialFeedSection from '../components/landing/SocialFeedSection';
import CTASection from '../components/landing/CTASection';
import LandingFooter from '../components/landing/LandingFooter';

export default function Landing() {
  return (
    <Box sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', position: 'relative' }}>
      {/* Invisible sentinel for reliable scroll detection */}
      <Box id="scroll-sentinel" sx={{ position: 'absolute', top: 0, height: '10px', width: '100%', pointerEvents: 'none', zIndex: -1 }} />
      <LandingNavbar />

      <LandingHero />

      <SocialProof />

      <Box id="features">
        <FeatureGrid />
      </Box>

      {/* Detailed System Sections */}
      <OnboardingSection />

      <WorkoutLoggingSection />

      <SocialFeedSection />

      <CTASection />

      <LandingFooter />
    </Box>
  );
}
