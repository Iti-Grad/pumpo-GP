import { Box, Typography, LinearProgress } from '@mui/material';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { useTranslation } from 'react-i18next';

export default function StatsWidget() {
  const { t } = useTranslation();

  const STATS = [
    { label: t('community.stats_widget.stats.global_pulse'),   value: '12,842' },
    { label: t('community.stats_widget.stats.active_entries'), value: '42.5k'  },
    { label: t('community.stats_widget.stats.avg_heart_rate'), value: '144 BPM'},
  ];

  const CHALLENGES = [
    { label: t('community.stats_widget.challenges.challenge1_name'), sub: t('community.stats_widget.challenges.challenge1_desc'), progress: 73, dimmed: false },
    { label: t('community.stats_widget.challenges.challenge2_name'), sub: t('community.stats_widget.challenges.challenge2_desc'), progress: 49, dimmed: true  },
  ];

  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>

      {/* ── GLOBAL PULSE ── */}
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography sx={{ fontSize: 10, color: 'text.secondary', letterSpacing: 1.2, fontWeight: 700, textTransform: 'uppercase' }}>
            {t('community.stats_widget.title')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
            <FiberManualRecordIcon sx={{ fontSize: 8, color: '#4caf82' }} />
            <Typography sx={{ fontSize: 10, color: '#4caf82', fontWeight: 700 }}>Live</Typography>
          </Box>
        </Box>

        {STATS.map((s) => (
          <Box key={s.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.6, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none', pb: 0 } }}>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{s.label}</Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{s.value}</Typography>
          </Box>
        ))}
      </Box>

      {/* ── ACTIVE CHALLENGES ── */}
      <Box sx={{ p: 2 }}>
        <Typography sx={{ fontSize: 10, color: 'text.secondary', letterSpacing: 1.2, fontWeight: 700, textTransform: 'uppercase', mb: 1.5 }}>
          {t('community.stats_widget.challenges_title')}
        </Typography>

        {CHALLENGES.map((ch) => (
          <Box key={ch.label} sx={{ mb: 1.5, '&:last-child': { mb: 0.5 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.35 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{ch.label}</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: ch.dimmed ? 'text.secondary' : 'primary.main' }}>
                {ch.progress}%
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 10, color: 'text.secondary', mb: 0.6 }}>{ch.sub}</Typography>
            <LinearProgress
              variant="determinate"
              value={ch.progress}
              sx={{
                height: 5, borderRadius: 3, bgcolor: 'action.hover',
                '& .MuiLinearProgress-bar': { bgcolor: ch.dimmed ? 'text.disabled' : 'primary.main', borderRadius: 3 },
              }}
            />
          </Box>
        ))}

        <Typography
          sx={{ fontSize: 10, color: 'text.secondary', textAlign: 'center', mt: 1.5, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: 0.5, '&:hover': { color: 'primary.main' } }}
        >
          {t('community.stats_widget.view_all') ?? 'View All Challenges'}
        </Typography>
      </Box>
    </Box>
  );
}
