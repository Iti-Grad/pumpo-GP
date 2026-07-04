import { useState } from 'react';
import { Box, Chip, CircularProgress, Typography } from '@mui/material';
import {
  Restaurant as NutritionIcon,
  CheckCircleOutlined as ReviewedIcon,
  HourglassEmpty as PendingIcon,
  LocalFireDepartment as CalIcon,
} from '@mui/icons-material';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';
const KCAL_COLOR = '#f59e0b';

export default function NutritionCard({ log, isDark, isRTL, t, onMarkReviewed }) {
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
        '&:hover': { borderColor: `${KCAL_COLOR}40` },
        position: 'relative',
        '&::before': {
          content: '""', position: 'absolute',
          top: 0, [isRTL ? 'right' : 'left']: 0,
          width: 3, height: '100%',
          bgcolor: KCAL_COLOR,
          borderRadius: isRTL ? '0 2px 2px 0' : '2px 0 0 2px',
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: isRTL ? 'row-reverse' : 'row', px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <Box sx={{ width: 28, height: 28, borderRadius: 1.5, bgcolor: `${KCAL_COLOR}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <NutritionIcon sx={{ fontSize: 14, color: KCAL_COLOR }} />
          </Box>
          <Box sx={{ textAlign: isRTL ? 'right' : 'left' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', fontFamily: FONT, lineHeight: 1 }}>
              {t('coach.logs.tab_nutrition')}
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'text.disabled', fontFamily: FONT }}>
              {logDate ? new Date(logDate).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          {log.totalDailyCalories != null && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
              <CalIcon sx={{ fontSize: 14, color: KCAL_COLOR }} />
              <Typography sx={{ fontWeight: 900, fontSize: '0.82rem', fontFamily: FONT, color: KCAL_COLOR }}>
                {log.totalDailyCalories} kcal
              </Typography>
            </Box>
          )}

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

      {/* Meals */}
      <Box sx={{ px: 2, py: 1.5, display: 'flex', flexDirection: 'column', gap: 1.2 }}>
        {log.meals?.length > 0
          ? log.meals.map((meal, i) => (
              <Box key={i}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: isRTL ? 'row-reverse' : 'row', mb: 0.5 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.75rem', fontFamily: FONT, color: KCAL_COLOR, textAlign: isRTL ? 'right' : 'left' }}>
                    {meal.mealName || `${t('coach.logs.meals')} ${i + 1}`}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    {meal.calories != null && (
                      <Typography sx={{ fontSize: '0.65rem', fontFamily: FONT, color: KCAL_COLOR, fontWeight: 800 }}>{meal.calories} kcal</Typography>
                    )}
                    {meal.protein != null && (
                      <Typography sx={{ fontSize: '0.65rem', fontFamily: FONT, color: '#3b82f6', fontWeight: 700 }}>P {meal.protein}g</Typography>
                    )}
                    {meal.carbs != null && (
                      <Typography sx={{ fontSize: '0.65rem', fontFamily: FONT, color: '#a855f7', fontWeight: 700 }}>C {meal.carbs}g</Typography>
                    )}
                    {meal.fat != null && (
                      <Typography sx={{ fontSize: '0.65rem', fontFamily: FONT, color: '#ef4444', fontWeight: 700 }}>F {meal.fat}g</Typography>
                    )}
                  </Box>
                </Box>
                {meal.foods?.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                    {meal.foods.map((food, fi) => (
                      <Chip
                        key={fi}
                        label={food}
                        size="small"
                        sx={{ height: 18, fontSize: '0.58rem', fontWeight: 600, fontFamily: FONT, bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', borderRadius: 1 }}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            ))
          : (
            <Typography sx={{ fontSize: '0.73rem', color: 'text.disabled', fontFamily: FONT }}>
              {t('coach.logs.no_meals')}
            </Typography>
          )
        }
      </Box>
    </Box>
  );
}
