import { Box, Typography, Chip, Skeleton } from '@mui/material';
import { TrendingDown, TrendingUp } from '@mui/icons-material';
import { getGlowStripe, getLimeAlpha } from '../../../theme/glowStripe';
import { useLanguage } from '../../../context/LanguageContext';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

/**
 * Props:
 *  weightData     — [{ day, val, active }] or null
 *  weightTrend    — string (e.g. "-0.5") or null
 *  fromCheckIns   — bool — true when data comes from /checkin submissions
 *  isLoading      — bool
 *  isDark, accent
 */
const WeightChart = ({ weightData, weightTrend, fromCheckIns, isLoading, isDark, accent }) => {
  const { t } = useLanguage();

  const chartMin = weightData ? Math.min(...weightData.map((d) => d.val)) : 0;
  const chartMax = weightData ? Math.max(...weightData.map((d) => d.val)) : 1;
  const chartRange = chartMax - chartMin || 1;
  const barHeight = (val) => Math.round(((val - chartMin) / chartRange) * 80) + 10;

  return (
    <Box sx={{
      ...getGlowStripe(isDark), p: 2.5,
      border: '1px solid', borderColor: 'divider', borderRadius: 3,
      bgcolor: 'background.paper', transition: 'border-color 0.3s',
      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
            {t('coach.checkins.weight_updates')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.6rem', letterSpacing: 1 }}>
            {fromCheckIns ? 'From check-in submissions' : t('coach.checkins.last_7_days')}
          </Typography>
        </Box>

        {weightTrend != null && (
          <Chip
            icon={Number(weightTrend) <= 0
              ? <TrendingDown sx={{ fontSize: 12, color: 'inherit !important' }} />
              : <TrendingUp sx={{ fontSize: 12, color: 'inherit !important' }} />}
            label={`${Number(weightTrend) > 0 ? '+' : ''}${weightTrend} kg`}
            size="small"
            sx={{
              bgcolor: Number(weightTrend) <= 0 ? 'rgba(5,150,105,0.1)' : 'rgba(239,68,68,0.1)',
              color: Number(weightTrend) <= 0 ? '#059669' : '#ef4444',
              fontWeight: 800, fontSize: '0.6rem', fontFamily: FONT, borderRadius: 1, height: 20,
            }}
          />
        )}
      </Box>

      {/* Chart */}
      {isLoading
        ? <Skeleton variant="rounded" height={100} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 2 }} />
        : weightData
          ? (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 100, px: 1 }}>
              {weightData.map((d, i) => (
                <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, flex: 1 }}>
                  <Box sx={{
                    width: '70%',
                    height: barHeight(d.val),
                    bgcolor: d.active ? accent : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)',
                    borderRadius: '3px 3px 0 0',
                    position: 'relative',
                    boxShadow: d.active ? `0 0 10px ${getLimeAlpha(isDark, 0.4)}` : 'none',
                    transition: 'background 0.2s',
                  }}>
                    {d.active && (
                      <Box sx={{
                        position: 'absolute', top: -22, left: '50%', transform: 'translateX(-50%)',
                        bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
                        px: 0.8, py: 0.2, borderRadius: 0.5, fontSize: '0.55rem', fontWeight: 900, fontFamily: FONT, whiteSpace: 'nowrap',
                      }}>
                        {d.val} kg
                      </Box>
                    )}
                  </Box>
                  <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, color: d.active ? accent : 'text.disabled', fontFamily: FONT }}>
                    {d.day}
                  </Typography>
                </Box>
              ))}
            </Box>
          )
          : (
            <Box sx={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1 }}>
                No weight data available
              </Typography>
            </Box>
          )}
    </Box>
  );
};

export default WeightChart;
