import { Box, Typography, Skeleton } from '@mui/material';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';
import SectionLabel from '../../../components/ui/SectionLabel';

const CaloriesRing = ({ consumed, goal, isDark }) => {
  const radius = 54;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const strokeDashoffset = circumference - progress * circumference;
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={normalizedRadius} fill="none" stroke={getLimeAlpha(isDark, 0.1)} strokeWidth={stroke} />
        <circle cx="60" cy="60" r={normalizedRadius} fill="none" stroke={accent} strokeWidth={stroke}
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round" transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.4rem', color: 'text.primary', lineHeight: 1 }}>
          {consumed}
        </Typography>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1.5, textTransform: 'uppercase' }}>
          kcal
        </Typography>
      </Box>
    </Box>
  );
};

const MacroBar = ({ label, current, goal, color, isDark }) => (
  <Box sx={{ mb: 1.5 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', color: 'text.secondary' }}>
        {current}g / {goal}g
      </Typography>
    </Box>
    <Box sx={{ height: 4, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.08), overflow: 'hidden' }}>
      <Box sx={{ height: '100%', width: `${goal > 0 ? Math.min((current / goal) * 100, 100) : 0}%`, bgcolor: color, borderRadius: 2, transition: 'width 0.6s ease' }} />
    </Box>
  </Box>
);

const OverviewFuelStatus = ({ todayNutrition, isLoading, isDark }) => {
  const accent = getAccentColor(isDark);

  const sumMacro = (field) => todayNutrition?.meals?.reduce((a, m) => a + (m[field] || 0), 0) ?? 0;
  const caloriesConsumed = todayNutrition?.totalDailyCalories ?? 0;
  const caloriesGoal     = todayNutrition?.targetCalories ?? 2500;
  const protein = { current: sumMacro('protein'), goal: todayNutrition?.targetProtein ?? 180 };
  const carbs   = { current: sumMacro('carbs'),   goal: todayNutrition?.targetCarbs   ?? 300 };
  const fats    = { current: sumMacro('fat'),      goal: todayNutrition?.targetFats    ?? 80  };

  if (isLoading) {
    return <Skeleton variant="rounded" height={200} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3, width: '100%' }} />;
  }

  return (
    <Box sx={{ width: '100%', ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' }}>
      <SectionLabel>Fuel Status</SectionLabel>
      <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flex: 1 }}>
        <CaloriesRing consumed={caloriesConsumed} goal={caloriesGoal} isDark={isDark} />
        <Box sx={{ flex: 1 }}>
          <MacroBar label="Protein" current={protein.current} goal={protein.goal} color={accent} isDark={isDark} />
          <MacroBar label="Carbs"   current={carbs.current}   goal={carbs.goal}   color="#38bdf8" isDark={isDark} />
          <MacroBar label="Fats"    current={fats.current}    goal={fats.goal}    color="rgba(255,255,255,0.4)" isDark={isDark} />
          <Typography sx={{ fontFamily: FONT, fontSize: '0.65rem', color: 'text.disabled', letterSpacing: 1, mt: 1 }}>
            DAILY GOAL — {caloriesGoal} KCAL
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default OverviewFuelStatus;
