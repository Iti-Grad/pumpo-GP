import { Avatar, Box, Chip, Tab, Tabs, Typography } from '@mui/material';
import { FitnessCenter as WorkoutIcon, Restaurant as NutritionIcon } from '@mui/icons-material';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const STATUS_FILTER_META = {
  pending:  { color: '#f59e0b' },
  reviewed: { color: '#22c55e' },
};

export default function LogsHeader({ selectedClient, total, tab, onTabChange, statusFilter, onStatusChange, accent, isRTL, t }) {
  const name     = selectedClient ? (selectedClient.profile?.fullName || selectedClient.username || selectedClient.email || '—') : '—';
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Box sx={{ px: 3, pt: 2.5, pb: 0, flexShrink: 0 }}>
      {/* Client info row + status filters */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: isRTL ? 'row-reverse' : 'row', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: `${accent}18`, color: accent, fontSize: '0.7rem', fontWeight: 900, fontFamily: FONT, border: `1.5px solid ${accent}30` }}>
            {initials}
          </Avatar>
          <Box sx={{ textAlign: isRTL ? 'right' : 'left' }}>
            <Typography sx={{ fontWeight: 900, fontSize: '1rem', fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.3, lineHeight: 1 }}>
              {name}
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'text.disabled', fontFamily: FONT }}>
              {total} {tab === 'workout' ? t('coach.logs.tab_workouts') : t('coach.logs.tab_nutrition')} {t('coach.logs.logs_found')}
            </Typography>
          </Box>
        </Box>

        {/* Status filter chips */}
        <Box sx={{ display: 'flex', gap: 0.8, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          {['all', 'pending', 'reviewed'].map((s) => {
            const meta   = STATUS_FILTER_META[s];
            const active = statusFilter === s;
            return (
              <Chip
                key={s}
                label={s === 'all' ? t('coach.logs.status_all') : t(`coach.logs.status_${s}`)}
                size="small"
                onClick={() => onStatusChange(s)}
                sx={{
                  fontFamily: FONT, fontWeight: 800, fontSize: '0.6rem', letterSpacing: 0.8,
                  textTransform: 'uppercase', height: 24, borderRadius: 1.5,
                  bgcolor: active ? (meta ? `${meta.color}20` : `${accent}20`) : 'transparent',
                  color: active ? (meta ? meta.color : accent) : 'text.disabled',
                  border: '1px solid', borderColor: active ? (meta ? `${meta.color}50` : `${accent}50`) : 'divider',
                  cursor: 'pointer', transition: 'all 0.15s',
                  '&:hover': { borderColor: meta ? meta.color : accent, color: meta ? meta.color : accent },
                }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Tabs */}
      <Tabs
        value={tab}
        onChange={(_, v) => onTabChange(v)}
        sx={{
          minHeight: 34, borderBottom: '1px solid', borderColor: 'divider',
          '& .MuiTab-root': { fontFamily: FONT, fontWeight: 800, fontSize: '0.68rem', letterSpacing: 1.5, minHeight: 34, py: 0, textTransform: 'uppercase' },
          '& .MuiTabs-indicator': { bgcolor: accent },
          '& .Mui-selected': { color: `${accent} !important` },
        }}
      >
        <Tab value="workout"   label={t('coach.logs.tab_workouts')}  icon={<WorkoutIcon   sx={{ fontSize: 13 }} />} iconPosition="start" />
        <Tab value="nutrition" label={t('coach.logs.tab_nutrition')} icon={<NutritionIcon sx={{ fontSize: 13 }} />} iconPosition="start" />
      </Tabs>
    </Box>
  );
}
