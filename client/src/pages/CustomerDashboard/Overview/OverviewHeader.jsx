import { Box, Typography, Skeleton } from '@mui/material';
import { getLimeAlpha, FONT } from '../../../theme/glowStripe';
import SectionLabel from '../../../components/ui/SectionLabel';
import LiveDot from '../../../components/ui/LiveDot';

const OverviewHeader = ({ profile, isLoadingProfile, isDark }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
    <Box>
      <SectionLabel>My Dashboard</SectionLabel>
      {isLoadingProfile ? (
        <Skeleton variant="text" width={260} height={44} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 }} />
      ) : (
        <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
          {`Welcome, ${profile?.fullName?.split(' ')[0] || 'Athlete'}`}
        </Typography>
      )}
      <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
        Ready to break your limits today?
      </Typography>
    </Box>
    <LiveDot isDark={isDark} />
  </Box>
);

export default OverviewHeader;
