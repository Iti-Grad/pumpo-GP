import { Box, Skeleton } from '@mui/material';
import { Typography } from '@mui/material';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';
import SectionLabel from '../../../components/ui/SectionLabel';
import EmptyState from '../../../components/ui/EmptyState';
import { useLanguage } from '../../../context/LanguageContext';

const OverviewCoachMessage = ({ latestScore, isLoading, isDark }) => {
  const accent = getAccentColor(isDark);
  const { t } = useLanguage();

  if (isLoading) {
    return <Skeleton variant="rounded" height={140} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3, width: '100%' }} />;
  }

  return (
    <Box sx={{ width: '100%', ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' }}>
      <SectionLabel>Coach Feedback</SectionLabel>
      {latestScore?.feedback ? (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.95rem', color: 'text.primary', fontStyle: 'italic', lineHeight: 1.7, mb: 1.5 }}>
            "{latestScore.feedback}"
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: accent }}>
            — {t('customer.overview.your_coach') || 'Your Coach'}
          </Typography>
        </Box>
      ) : (
        <EmptyState compact title={t('common.empty.no_notes')} subtitle={t('common.empty.no_checkins_subtitle')} />
      )}
    </Box>
  );
};

export default OverviewCoachMessage;
