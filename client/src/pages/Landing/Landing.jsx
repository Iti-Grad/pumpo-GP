import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import useFetched from '../../hooks/useFetched';
import { fetchCoachService } from '../../services/coach.service';
import { fetchPackageOfferService } from '../../services/packages.service';
import LandingNavbar from '../../components/landing/LandingNavbar';
import LandingHero from '../../components/landing/LandingHero';
import FeaturesSection from '../../components/landing/FeaturesSection';
import HowItWorksSection from '../../components/landing/HowItWorksSection';
import WorkoutLoggingSection from '../../components/landing/WorkoutLoggingSection';
import CoachSection from '../../components/landing/CoachSection';
import PackagesSection from '../../components/landing/PackagesSection';
import CTASection from '../../components/landing/CTASection';
import LandingFooter from '../../components/landing/LandingFooter';

export default function Landing() {
  const { isRTL } = useLanguage();
  const { hash } = useLocation();

  const coach = useFetched('coach', fetchCoachService);
  const offer = useFetched('packages', fetchPackageOfferService);
  const isLoading = coach.isLoading || offer.isLoading;
  const hasPackages = Boolean(offer.data?.packages.length);
  const sections = [...(coach.data ? ['coach'] : []), 'features', ...(hasPackages ? ['packages'] : [])];

  // Waits for the coach and the packages, because they push the page down when they appear
  useEffect(() => {
    if (hash && !isLoading) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, isLoading]);

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', position: 'relative' }}>
      <Box id="scroll-sentinel" sx={{ position: 'absolute', top: 0, height: '10px', width: '100%', pointerEvents: 'none', zIndex: -1 }} />
      <LandingNavbar sections={sections} />
      <LandingHero hasPackages={hasPackages} />
      {coach.data && <CoachSection coach={coach.data} />}
      <FeaturesSection />
      <HowItWorksSection />
      <WorkoutLoggingSection />
      {hasPackages && <PackagesSection offer={offer.data} />}
      <CTASection hasPackages={hasPackages} />
      <LandingFooter sections={sections} />
    </Box>
  );
}
