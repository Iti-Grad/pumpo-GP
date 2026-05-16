import { Box, Typography, Button } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { useTranslation } from 'react-i18next';

export default function CoachingWidget() {
  const { t } = useTranslation();

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 1.5,
      p: 1,
      mb: 1,
      width: '100%',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, mb: 0.5 }}>
        <LightbulbIcon sx={{ color: 'primary.main', fontSize: 14 }} />
        <Typography sx={{ fontSize: 9, color: 'text.secondary', letterSpacing: 1, fontWeight: 700 }}>
          {t('community.coaching_widget.title')}
        </Typography>
      </Box>

      <Typography sx={{ fontWeight: 600, fontSize: 11, mb: 0.4 }}>
        {t('community.coaching_widget.headline')}
      </Typography>

      <Typography sx={{ fontSize: 10, color: 'text.secondary', lineHeight: 1.4, mb: 0.75 }}>
        {t('community.coaching_widget.description')}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, mb: 0.75 }}>
        <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111', fontWeight: 700, fontSize: 10 }}>
          C
        </Box>
        <Typography sx={{ fontSize: 11, fontWeight: 600 }}>{t('community.coaching_widget.coach_name')}</Typography>
      </Box>

      <Button fullWidth variant="contained" color="primary"
        sx={{ color: '#111', fontWeight: 700, borderRadius: 1, fontSize: 10, padding: '6px' }}>
        {t('community.coaching_widget.read_full')}
      </Button>
    </Box>
  );
}