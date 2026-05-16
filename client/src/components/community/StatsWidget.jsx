import { Box, Typography, LinearProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function StatsWidget() {
  const { t } = useTranslation();

  const STATS = [
    { label: t('community.stats_widget.stats.global_pulse'), value: 91480 },
    { label: t('community.stats_widget.stats.active_entries'), value: 23803 },
    { label: t('community.stats_widget.stats.elite_engaged'), value: '42.5k' },
    { label: t('community.stats_widget.stats.avg_heart_rate'), value: '144 BPM' },
  ];

  const CHALLENGES = [
    { label: t('community.stats_widget.challenges.challenge1_name'), sub: t('community.stats_widget.challenges.challenge1_desc'), progress: 70 },
    { label: t('community.stats_widget.challenges.challenge2_name'), sub: t('community.stats_widget.challenges.challenge2_desc'), progress: 90 },
  ];

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 2,
      p: 1.75,
      width: '100%',
      minHeight: 300,
    }}>
      <Typography sx={{ fontSize: 12, color: 'text.secondary', letterSpacing: 1.1, fontWeight: 700, mb: 1.5 }}>
        {t('community.stats_widget.title')}
      </Typography>

      {STATS.map((stat) => (
        <Box key={stat.label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.1 }}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{stat.label}</Typography>
          <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{stat.value}</Typography>
        </Box>
      ))}

      <Box sx={{ mt: 1.5, mb: 1 }}>
        <Typography sx={{ fontSize: 11, color: 'text.secondary', letterSpacing: 1, fontWeight: 700, mb: 1.1 }}>
          {t('community.stats_widget.challenges_title')}
        </Typography>
        {CHALLENGES.map((ch) => (
          <Box key={ch.label} sx={{ mb: 1.3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 600 }}>{ch.label}</Typography>
              <Typography sx={{ fontSize: 11, color: 'primary.main' }}>{ch.progress}%</Typography>
            </Box>
            <Typography sx={{ fontSize: 10, color: 'text.secondary', mb: 0.5 }}>{ch.sub}</Typography>
            <LinearProgress
              variant="determinate"
              value={ch.progress}
              sx={{
                height: 5,
                borderRadius: 2,
                bgcolor: 'action.hover',
                '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' }
              }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
}