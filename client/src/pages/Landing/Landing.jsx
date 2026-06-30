import { Box } from '@mui/material';
import LandingNavbar from '../../components/landing/LandingNavbar';
import LandingHero from '../../components/landing/LandingHero';
import SocialProof from '../../components/landing/SocialProof';
import OnboardingSection from '../../components/landing/OnboardingSection';
import WorkoutLoggingSection from '../../components/landing/WorkoutLoggingSection';
import SocialFeedSection from '../../components/landing/SocialFeedSection';
import CTASection from '../../components/landing/CTASection';
import LandingFooter from '../../components/landing/LandingFooter';
import StatsSection from '../../components/landing/StatsSection';
import FlipCardsSection from '../../components/landing/FlipCardsSection';
import CoachesSection from '../../components/landing/CoachesSection';

export default function Landing() {
  return (
    <Box sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', position: 'relative' }}>
      <Box id="scroll-sentinel" sx={{ position: 'absolute', top: 0, height: '10px', width: '100%', pointerEvents: 'none', zIndex: -1 }} />
      <LandingNavbar />
      <LandingHero />
      <SocialProof />
      <StatsSection />
      <Box id="features">
        <FlipCardsSection />
      </Box>
      <OnboardingSection />
      <WorkoutLoggingSection />
      <SocialFeedSection />
      {/* Coaches Section - clicking "View all coaches" goes to /coaches */}
      <CoachesSection />
      <CTASection />
      <LandingFooter />
    </Box>
  );
}
