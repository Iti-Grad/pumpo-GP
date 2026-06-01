import { Box, Typography, Button, Avatar } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { useTranslation } from 'react-i18next';

export default function CoachingWidget() {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: 2,
        mb: 1.5,
      }}
    >
      {/* COACHING ADVISORY tag */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
        <LightbulbIcon sx={{ color: 'primary.main', fontSize: 12 }} />
        <Typography sx={{ fontSize: 9, color: 'primary.main', letterSpacing: 1.5, fontWeight: 700, textTransform: 'uppercase' }}>
          {t('community.coaching_widget.title')}
        </Typography>
      </Box>

      {/* Headline */}
      <Typography sx={{ fontWeight: 800, fontSize: 16, mb: 0.75, lineHeight: 1.25 }}>
        {t('community.coaching_widget.headline')}
      </Typography>

      {/* Quote */}
      <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.65, mb: 1.25, fontStyle: 'italic' }}>
        "{t('community.coaching_widget.description')}"
      </Typography>

      {/* Coach row */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: '#111', fontWeight: 700, width: 28, height: 28, fontSize: '0.72rem' }}>
          C
        </Avatar>
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>
            {t('community.coaching_widget.coach_name')}
          </Typography>
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>Performance Lead</Typography>
        </Box>
      </Box>

      {/* CTA */}
      <Button
        fullWidth variant="contained" color="primary"
        sx={{ color: '#111', fontWeight: 700, borderRadius: 1, fontSize: 11, py: 0.85, letterSpacing: 0.5 }}
      >
        {t('community.coaching_widget.read_full')}
      </Button>
    </Box>
  );
}
