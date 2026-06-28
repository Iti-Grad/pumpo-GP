import { Box, Typography, Chip, LinearProgress, Skeleton } from '@mui/material';
import { getGlowStripe, getLimeAlpha } from '../../../theme/glowStripe';
import { useLanguage } from '../../../context/LanguageContext';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children, sx = {} }) => (
  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5, ...sx }}>
    {children}
  </Typography>
);

/**
 * Props:
 *  feedbackItems    — [{ label, value, percent }]  from adherence scores
 *  latestCheckIn    — { mood, energyLevel, notes, createdAt } from GET /checkin
 *  latestScore      — { weekStartDate, workoutAdherence, nutritionAdherence }
 *  clientLogs       — workout log docs (for fallback notes)
 *  isLoading        — bool
 *  isLoadingCheckIns — bool
 *  isDark, accent
 */
const WeeklyFeedback = ({ feedbackItems, latestCheckIn, latestScore, clientLogs, isLoading, isLoadingCheckIns, isDark, accent }) => {
  const { t } = useLanguage();

  const dateLabel = latestScore?.weekStartDate
    ? new Date(latestScore.weekStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : latestCheckIn?.createdAt
      ? new Date(latestCheckIn.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '—';

  const notes = latestCheckIn?.notes || clientLogs?.[0]?.overallNotes || null;

  return (
    <Box sx={{
      ...getGlowStripe(isDark), p: 2.5,
      border: '1px solid', borderColor: 'divider', borderRadius: 3,
      bgcolor: 'background.paper', transition: 'border-color 0.3s',
      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
        <SectionLabel sx={{ mb: 0 }}>{t('coach.checkins.weekly_feedback')}</SectionLabel>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, fontFamily: FONT, fontSize: '0.6rem' }}>
          {dateLabel}
        </Typography>
      </Box>

      {/* Adherence bars */}
      {isLoading
        ? [0, 1].map((i) => (
            <Box key={i} sx={{ mb: 3 }}>
              <Skeleton variant="text" width="80%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
              <Skeleton variant="rounded" height={4} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 2 }} />
            </Box>
          ))
        : feedbackItems.map((item, i) => (
            <Box key={i} sx={{ mb: i === 0 ? 3 : 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT, letterSpacing: 1 }}>
                  {item.label}
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: accent }}>
                  {item.value}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={item.percent}
                sx={{
                  height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)',
                  '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 2, boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.4)}` },
                }}
              />
            </Box>
          ))}

      {/* Mood & energy chips from /checkin */}
      {latestCheckIn && (
        <Box sx={{ mt: 2.5, display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {latestCheckIn.mood && (
            <Chip
              label={`Mood: ${latestCheckIn.mood}`}
              size="small"
              sx={{ height: 20, fontSize: '0.6rem', fontWeight: 700, fontFamily: FONT, borderRadius: 1, bgcolor: getLimeAlpha(isDark, 0.06), color: accent }}
            />
          )}
          {latestCheckIn.energyLevel != null && (
            <Chip
              label={`Energy: ${latestCheckIn.energyLevel}/10`}
              size="small"
              sx={{ height: 20, fontSize: '0.6rem', fontWeight: 700, fontFamily: FONT, borderRadius: 1, bgcolor: 'rgba(59,130,246,0.08)', color: '#3b82f6' }}
            />
          )}
        </Box>
      )}

      {/* Notes */}
      <Box sx={{ mt: 2.5 }}>
        <SectionLabel>{t('coach.checkins.notes')}</SectionLabel>
        <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
          {isLoadingCheckIns
            ? <Skeleton variant="text" width="90%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            : (
              <Typography variant="body2" sx={{ fontStyle: 'italic', lineHeight: 1.8, opacity: notes ? 0.75 : 0.4, fontSize: '0.82rem' }}>
                {notes || 'No notes submitted for this period.'}
              </Typography>
            )}
        </Box>
      </Box>
    </Box>
  );
};

export default WeeklyFeedback;
