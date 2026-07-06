import { Box, Typography } from '@mui/material';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';
import SectionLabel from '../../../components/ui/SectionLabel';

const MOCK_COACH_MESSAGE = {
  text: 'Stay consistent this week. Focus on form over weight.',
  coach: 'Coach Sara',
};

const OverviewCoachMessage = ({ latestScore, isDark }) => {
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ width: '100%', ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' }}>
      <SectionLabel>Coach Message</SectionLabel>
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography sx={{ fontFamily: FONT, fontSize: '0.95rem', color: 'text.primary', fontStyle: 'italic', lineHeight: 1.7, mb: 1.5 }}>
          "{MOCK_COACH_MESSAGE.text}"
        </Typography>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: accent }}>
          — {MOCK_COACH_MESSAGE.coach}
        </Typography>
        {latestScore?.feedback && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled', mb: 0.5 }}>
              Coach Feedback
            </Typography>
            <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', fontStyle: 'italic' }}>
              "{latestScore.feedback}"
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default OverviewCoachMessage;
