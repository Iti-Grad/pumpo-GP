import { Box, Button, Link, Typography, useTheme } from '@mui/material';
import { PlayCircleOutlined as WatchIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getLimeAlpha } from '../../theme/glowStripe';
import { groupByDay, MEAL_NUMBERS, TARGETS } from '../../utils/planForms';

const grid = (min) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))`, gap: 2 });
const box = { border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 };

const Value = ({ label, children }) => (
  <Box sx={{ textAlign: 'center', flex: 1, minWidth: 0 }}>
    <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontSize: '0.85rem', fontWeight: 900 }} dir="auto">{children}</Typography>
  </Box>
);

const Exercise = ({ exercise }) => {
  const { t, lang } = useLanguage();
  const { exerciseName, nameAr, mediaUrl, sets, reps, targetWeight, rpe, notes } = exercise;
  return (
    <Box sx={{ py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '0.88rem' }}>{(lang === 'ar' && nameAr) || exerciseName}</Typography>
        {mediaUrl && (
          <Link href={mediaUrl} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.75rem', fontWeight: 700 }}>
            <WatchIcon sx={{ fontSize: 16 }} />{t('plans.watch')}
          </Link>
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Value label={t('plans.sets')}>{sets ?? '—'}</Value>
        <Value label={t('plans.reps')}>{reps || '—'}</Value>
        <Value label={t('plans.weight')}>{targetWeight ? t('plans.kg', { value: targetWeight }) : '—'}</Value>
        {rpe != null && <Value label={t('plans.rpe')}>{rpe}</Value>}
      </Box>
      {notes && <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', mt: 1 }}>{notes}</Typography>}
    </Box>
  );
};

/** What a plan contains, to read only. onLogDay adds a button that starts a training log for that day. */
export default function PlanContent({ type, plan, onLogDay }) {
  const { t } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';

  return (
    <Box>
      {plan.description && <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 2, whiteSpace: 'pre-line' }}>{plan.description}</Typography>}

      {type === 'workout' ? (
        <Box sx={grid(260)}>
          {groupByDay(plan.exercises).map(({ day, exercises }) => (
            <Box key={day ?? 'any'} sx={{ ...box, display: 'flex', flexDirection: 'column' }}>
              <Typography sx={{ fontWeight: 900, color: 'primary.main', mb: 1 }}>{t(`plans.days.${day ?? 'any'}`)}</Typography>
              {exercises.map((exercise, i) => <Exercise key={exercise._id ?? i} exercise={exercise} />)}
              {onLogDay && (
                <Button size="small" variant="outlined" onClick={() => onLogDay(exercises)} sx={{ mt: 'auto', py: 0.8, fontSize: '0.75rem', letterSpacing: 0 }}>
                  {t('plans.log_day')}
                </Button>
              )}
            </Box>
          ))}
        </Box>
      ) : (
        <>
          <Box sx={{ ...box, display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2, bgcolor: getLimeAlpha(isDark, 0.04) }}>
            {TARGETS.filter((key) => plan[key] != null).map((key) => (
              <Value key={key} label={t(`plans.${key}`)}>{t(`plans.unit_${key}`, { value: plan[key] })}</Value>
            ))}
          </Box>
          <Box sx={grid(220)}>
            {(plan.meals ?? []).map((meal, i) => (
              <Box key={meal._id ?? i} sx={box}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1 }}>
                  <Typography sx={{ fontWeight: 900, fontSize: '0.9rem' }}>{meal.mealName}</Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: '0.78rem' }} dir="auto">{meal.time}</Typography>
                </Box>
                <Box component="ul" sx={{ m: 0, ps: 2.5, paddingInlineStart: 2.5, fontSize: '0.82rem' }}>
                  {(meal.foods ?? []).map((food, j) => <li key={j}>{food}</li>)}
                </Box>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 1 }}>
                  {MEAL_NUMBERS.filter((key) => meal[key]).map((key) => `${t(`plans.${key}`)}: ${meal[key]}`).join(' · ')}
                </Typography>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
