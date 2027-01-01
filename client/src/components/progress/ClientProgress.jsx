import { Accordion, AccordionDetails, AccordionSummary, Box, Skeleton, Typography } from '@mui/material';
import { ExpandMore as ExpandIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import useDateRange from '../../hooks/useDateRange';
import useFetched from '../../hooks/useFetched';
import { fetchProgressService } from '../../services/clientProgress.service';
import { dayOf, formatDay } from '../../utils/dateRange';
import { LoadError } from './Card';
import DateRangeFilter from './DateRangeFilter';
import PhotoHistory from './PhotoHistory';
import ProgressCharts from './ProgressCharts';
import ProgressStats from './ProgressStats';
import RecordList from './RecordList';

const rowSx = { bgcolor: 'transparent', backgroundImage: 'none', borderBottom: '1px solid', borderColor: 'divider', '&::before': { display: 'none' } };
const total = (items, key) => Math.round(items?.reduce((sum, item) => sum + (item[key] || 0), 0) ?? 0);

/** One line for a record, which opens to show its details. */
function RecordRow({ date, note, children }) {
  const { lang } = useLanguage();
  return (
    <Accordion disableGutters elevation={0} sx={rowSx} slotProps={{ transition: { unmountOnExit: true } }}>
      <AccordionSummary expandIcon={<ExpandIcon />} sx={{ px: 0 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem' }}>{formatDay(dayOf(date), lang)}</Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>{note}</Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 0, pt: 0, '& p': { fontSize: '0.82rem', py: 0.3 } }}>{children}</AccordionDetails>
    </Accordion>
  );
}

/** The coach's view of a client between two days. One filter decides what every part of it shows. */
export default function ClientProgress({ clientId }) {
  const { t } = useLanguage();
  const [range, setRange] = useDateRange();
  const days = `${range.from}|${range.to}`;
  const { data: progress, isLoading, failed, retry } = useFetched(`${clientId}|${days}`, () => fetchProgressService(clientId, range));
  const list = { clientId, range };

  return (
    <Box component="section" sx={{ mb: 3 }}>
      <Typography component="h2" sx={{ fontWeight: 900, fontSize: '1.15rem', mb: 1.5 }}>{t('progress.title')}</Typography>
      <DateRangeFilter range={range} onChange={setRange} />

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
        {failed && <LoadError onRetry={retry} />}
        {!progress && isLoading && <Skeleton variant="rounded" height={320} sx={{ borderRadius: 3 }} />}
        {progress && <ProgressStats progress={progress} isLoading={isLoading} />}
        {progress && <ProgressCharts progress={progress} isLoading={isLoading} />}

        <PhotoHistory key={`photos|${days}`} {...list} />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2, alignItems: 'start' }}>
          <RecordList key={`workouts|${days}`} {...list} title={t('progress.workout_history')} path="/workout/logs" emptyText={t('progress.no_workouts')}>
            {(logs) => logs.map((log) => (
              <RecordRow key={log._id} date={log.date} note={t('progress.exercises', { count: log.exercises?.length ?? 0 })}>
                {log.exercises?.map((exercise, index) => (
                  <Typography key={index}>
                    <b>{exercise.exerciseName}</b>{' '}
                    <span dir="ltr">{exercise.sets ?? '—'} × {exercise.reps ?? '—'}{exercise.weight ? ` × ${exercise.weight} kg` : ''}</span>
                  </Typography>
                ))}
                {log.overallNotes && <Typography sx={{ color: 'text.secondary' }}>{log.overallNotes}</Typography>}
              </RecordRow>
            ))}
          </RecordList>

          <RecordList key={`food|${days}`} {...list} title={t('progress.food_history')} path="/nutrition/logs" emptyText={t('progress.no_food')}>
            {(logs) => logs.map((log) => (
              <RecordRow key={log._id} date={log.date} note={t('progress.food_note', { calories: total(log.meals, 'calories') || log.totalDailyCalories || 0, protein: total(log.meals, 'protein') })}>
                {log.meals?.map((meal, index) => (
                  <Typography key={index}><b>{meal.mealName}</b> {t('progress.food_note', { calories: meal.calories ?? 0, protein: meal.protein ?? 0 })}</Typography>
                ))}
                <Typography sx={{ color: 'text.secondary' }}>{t('progress.macros', { carbs: total(log.meals, 'carbs'), fat: total(log.meals, 'fat') })}</Typography>
              </RecordRow>
            ))}
          </RecordList>
        </Box>
      </Box>
    </Box>
  );
}
