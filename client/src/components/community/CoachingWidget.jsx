import { Box, Typography, Button, Avatar } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe } from '../../theme/glowStripe';

export default function CoachingWidget() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        ...getGlowStripe(isDark),
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: 2,
        mb: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
        <LightbulbIcon sx={{ color: 'primary.main', fontSize: 12 }} />
        <Typography sx={{ fontSize: 9, color: 'primary.main', letterSpacing: isRTL ? 0 : 1.5, fontWeight: 700, textTransform: 'uppercase' }}>
          {t('community.coaching_widget.title')}
        </Typography>
      </Box>

      <Typography sx={{ fontWeight: 800, fontSize: 16, mb: 0.75, lineHeight: 1.25 }}>
        {t('community.coaching_widget.headline')}
      </Typography>

      <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.65, mb: 1.25, fontStyle: 'italic' }}>
        "{t('community.coaching_widget.description')}"
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, width: 28, height: 28, fontSize: '0.72rem' }}>
          C
        </Avatar>
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>
            {t('community.coaching_widget.coach_name')}
          </Typography>
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>
            {t('community.coaching_widget.performance_lead')}
          </Typography>
        </Box>
      </Box>

      <Button
        fullWidth variant="contained" color="primary"
        sx={{ color: 'primary.contrastText', fontWeight: 700, borderRadius: 1, fontSize: 11, py: 0.85, letterSpacing: isRTL ? 0 : 0.5 }}
      >
        {t('community.coaching_widget.read_full')}
      </Button>
    </Box>
  );
}
