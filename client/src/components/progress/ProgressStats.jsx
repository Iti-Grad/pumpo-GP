import { Box, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';

const percent = (value) => (value === null ? '—' : `${value}%`);

function Stat({ label, value, note }) {
  return (
    <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Typography sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.72rem', mb: 0.8 }}>{label}</Typography>
      <Typography component="div" sx={{ fontWeight: 900, fontSize: '1.5rem', lineHeight: 1.1 }}><bdi>{value}</bdi></Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.72rem', mt: 0.7 }}>{note}</Typography>
    </Box>
  );
}

/** Every number of the chosen period. A dash means there is nothing to measure, which is not the same as 0. */
export default function ProgressStats({ progress, isLoading }) {
  const { t } = useLanguage();
  const { adherence, workouts, nutrition, weight } = progress;
  const change = weight.change === null ? null : `${weight.change > 0 ? '+' : ''}${weight.change}`;

  return (
    <Box aria-busy={isLoading} sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', xl: 'repeat(6, 1fr)' }, gap: 2, opacity: isLoading ? 0.35 : 1, transition: 'opacity 0.15s' }}>
      <Stat label={t('progress.overall')} value={percent(adherence.overall)} note={t(adherence.overall === null ? 'progress.no_plan' : 'progress.overall_note')} />
      <Stat
        label={t('progress.workout_score')} value={percent(adherence.workout)}
        note={adherence.workout === null ? t('progress.no_plan') : t('progress.workout_note', { done: adherence.trained, planned: adherence.sessions })}
      />
      <Stat
        label={t('progress.nutrition_score')} value={percent(adherence.nutrition)}
        note={adherence.nutrition === null ? t('progress.no_plan') : t('progress.nutrition_note', { done: adherence.followed, planned: adherence.mealDays })}
      />
      <Stat label={t('progress.workouts')} value={workouts.total} note={t('progress.volume_note', { volume: workouts.volume.toLocaleString('en') })} />
      <Stat
        label={t('progress.calories')} value={nutrition.calories === null ? '—' : nutrition.calories.toLocaleString('en')}
        note={nutrition.days ? t('progress.calories_note', { days: nutrition.days, protein: nutrition.protein }) : t('progress.no_food')}
      />
      <Stat
        label={t('progress.weight')} value={weight.latest === null ? '—' : t('progress.kg', { value: weight.latest })}
        note={weight.latest === null ? t('progress.no_weight') : change === null ? t('progress.one_weight') : t('progress.weight_note', { change: `\u200e${change}` })}
      />
    </Box>
  );
}
