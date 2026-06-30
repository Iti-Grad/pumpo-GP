import { useState } from 'react';
import { Box, Chip, CircularProgress, Typography } from '@mui/material';
import {
  FitnessCenter as WorkoutIcon,
  CheckCircleOutlined as ReviewedIcon,
  HourglassEmpty as PendingIcon,
  Scale as WeightIcon,
  Repeat as RepsIcon,
} from '@mui/icons-material';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export default function WorkoutCard({ log, accent, isDark, isRTL, t, onMarkReviewed }) {
  const [loading, setLoading] = useState(false);
  const isPending = log.status === 'pending';
  const statusColor = isPending ? '#f59e0b' : '#22c55e';
  const logDate = log.date || log.createdAt;

  const handleToggle = async () => {
    if (!isPending || loading) return;
    setLoading(true);
    try {
      await onMarkReviewed(log._id, 'reviewed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        border: '1px solid', borderColor: 'divider', borderRadius: 2.5,
        bgcolor: 'background.paper', overflow: 'hidden',
        transition: 'border-color 0.2s',
        '&:hover': { borderColor: `${accent}40` },
        position: 'relative',
        '&::before': {
          content: '""', position: 'absolute',
          top: 0, [isRTL ? 'right' : 'left']: 0,
          width: 3, height: '100%',
          bgcolor: accent,
          borderRadius: isRTL ? '0 2px 2px 0' : '2px 0 0 2px',
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: isRTL ? 'row-reverse' : 'row', px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <Box sx={{ width: 28, height: 28, borderRadius: 1.5, bgcolor: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <WorkoutIcon sx={{ fontSize: 14, color: accent }} />
          </Box>
          <Box sx={{ textAlign: isRTL ? 'right' : 'left' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', fontFamily: FONT, lineHeight: 1 }}>
              {t('coach.logs.tab_workouts')}
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'text.disabled', fontFamily: FONT }}>
              {logDate ? new Date(logDate).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <Chip
            label={`${log.exercises?.length ?? 0} ${t('coach.logs.exercises')}`}
            size="small"
            sx={{ height: 18, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, bgcolor: `${accent}12`, color: accent, borderRadius: 1 }}
          />

          {/* Status toggle */}
          <Chip
            icon={loading
              ? <CircularProgress size={10} sx={{ color: 'inherit' }} />
              : isPending
                ? <PendingIcon  sx={{ fontSize: 11 }} />
                : <ReviewedIcon sx={{ fontSize: 11 }} />
            }
            label={t(isPending ? 'coach.logs.status_pending' : 'coach.logs.status_reviewed')}
            size="small"
            onClick={handleToggle}
            sx={{
              height: 20, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5,
              bgcolor: `${statusColor}15`, color: statusColor, borderRadius: 1,
              cursor: isPending ? 'pointer' : 'default',
              border: '1px solid transparent',
              transition: 'all 0.15s',
              '& .MuiChip-icon': { color: 'inherit' },
              ...(isPending && {
                '&:hover': { bgcolor: `${statusColor}28`, borderColor: `${statusColor}60` },
              }),
            }}
          />
        </Box>
      </Box>

      {/* Exercise list */}
      <Box sx={{ px: 2, pt: 1.5, pb: 1.5 }}>
        {log.exercises?.length > 0
          ? log.exercises.map((ex, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  py: 0.8,
                  borderBottom: i < log.exercises.length - 1 ? '1px solid' : 'none',
                  borderColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)',
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: '0.78rem', fontFamily: FONT, textAlign: isRTL ? 'right' : 'left' }}>
                  {ex.exerciseName}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5, flexDirection: isRTL ? 'row-reverse' : 'row', flexShrink: 0 }}>
                  {ex.sets != null && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                      <RepsIcon sx={{ fontSize: 11, color: 'text.disabled' }} />
                      <Typography sx={{ fontSize: '0.68rem', fontFamily: FONT, color: 'text.secondary', fontWeight: 600 }}>
                        {ex.sets} × {ex.reps ?? '—'}
                      </Typography>
                    </Box>
                  )}
                  {ex.weight != null && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                      <WeightIcon sx={{ fontSize: 11, color: 'text.disabled' }} />
                      <Typography sx={{ fontSize: '0.68rem', fontFamily: FONT, color: accent, fontWeight: 800 }}>
                        {ex.weight} kg
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            ))
          : (
            <Typography sx={{ fontSize: '0.73rem', color: 'text.disabled', fontFamily: FONT }}>
              {t('coach.logs.no_exercises')}
            </Typography>
          )
        }
      </Box>
    </Box>
  );
}
