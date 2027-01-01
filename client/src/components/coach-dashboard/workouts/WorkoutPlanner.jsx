import { Box, Button, IconButton, MenuItem, TextField, Typography } from '@mui/material';
import { Add as AddIcon, Close as RemoveIcon, DragIndicator as DragIcon } from '@mui/icons-material';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useLanguage } from '../../../context/LanguageContext';
import { DAYS } from '../../../utils/planForms';

const NUMBERS = [
  ['sets', { type: 'number', min: 1, max: 100, step: 1 }],
  ['reps', { maxLength: 20, dir: 'ltr' }], // text, for "8-10" or "AMRAP"
  ['targetWeight', { type: 'number', min: 0, max: 1000, step: 'any' }],
  ['rpe', { type: 'number', min: 0, max: 10, step: 0.5 }],
];
const LABELS = { targetWeight: 'weight_kg' };

const ExerciseRow = ({ exercise, dayKey, onChange, onRemove }) => {
  const { t, lang } = useLanguage();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: exercise.key, data: { dayKey } });
  const set = (field) => (e) => onChange({ [field]: e.target.value });

  return (
    <Box ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'background.default', opacity: isDragging ? 0.4 : 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
        <Box {...attributes} {...listeners} aria-label={t('plans.move')} sx={{ display: 'flex', cursor: 'grab', touchAction: 'none', color: 'text.disabled', p: 0.5 }}><DragIcon sx={{ fontSize: 18 }} /></Box>
        <Typography sx={{ flex: 1, fontWeight: 800, fontSize: '0.88rem' }}>{(lang === 'ar' && exercise.nameAr) || exercise.exerciseName}</Typography>
        <IconButton size="small" aria-label={t('plans.remove')} onClick={onRemove}><RemoveIcon sx={{ fontSize: 16 }} /></IconButton>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, mb: 1.5 }}>
        {NUMBERS.map(([field, { type, ...htmlInput }]) => (
          <TextField
            key={field} size="small" type={type} label={t(`plans.${LABELS[field] ?? field}`)} value={exercise[field]} onChange={set(field)}
            slotProps={{ htmlInput, inputLabel: { shrink: true } }} sx={{ '& input': { px: 1 } }}
          />
        ))}
      </Box>
      <TextField fullWidth multiline size="small" variant="standard" placeholder={t('plans.exercise_notes')} value={exercise.notes} onChange={set('notes')} slotProps={{ htmlInput: { maxLength: 500 } }} />
    </Box>
  );
};

const DayCard = ({ day, usedDays, onChange, onRemove }) => {
  const { t } = useLanguage();
  const { isOver, setNodeRef } = useDroppable({ id: day.key, data: { dayKey: day.key } });
  const setExercises = (exercises) => onChange({ exercises });

  return (
    <Box ref={setNodeRef} sx={{ p: 2, border: '1px solid', borderColor: isOver ? 'primary.main' : 'divider', borderRadius: 3, bgcolor: 'background.paper', minHeight: 200 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <TextField select variant="standard" value={day.day} onChange={(e) => onChange({ day: e.target.value })} slotProps={{ htmlInput: { 'aria-label': t('plans.day') } }} sx={{ minWidth: 120 }}>
          {DAYS.map((d) => <MenuItem key={d} value={d} disabled={d !== day.day && usedDays.includes(d)}>{t(`plans.days.${d}`)}</MenuItem>)}
        </TextField>
        <Button size="small" color="error" onClick={onRemove} sx={{ py: 0.5, fontSize: '0.7rem', letterSpacing: 0 }}>{t('plans.remove_day')}</Button>
      </Box>
      <SortableContext items={day.exercises.map((e) => e.key)} strategy={verticalListSortingStrategy}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {day.exercises.map((exercise) => (
            <ExerciseRow
              key={exercise.key} exercise={exercise} dayKey={day.key}
              onChange={(change) => setExercises(day.exercises.map((e) => (e.key === exercise.key ? { ...e, ...change } : e)))}
              onRemove={() => setExercises(day.exercises.filter((e) => e.key !== exercise.key))}
            />
          ))}
        </Box>
      </SortableContext>
      <Typography sx={{ textAlign: 'center', color: 'text.secondary', fontSize: '0.75rem', py: 2 }}>{t('plans.drop_here')}</Typography>
    </Box>
  );
};

/** The week: one card for each training day. */
export default function WorkoutPlanner({ days, onChangeDay, onRemoveDay, onAddDay }) {
  const { t } = useLanguage();
  const usedDays = days.map((d) => d.day);
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 2, alignItems: 'start' }}>
      {days.map((day) => (
        <DayCard key={day.key} day={day} usedDays={usedDays} onChange={(change) => onChangeDay(day.key, change)} onRemove={() => onRemoveDay(day.key)} />
      ))}
      {days.length < 7 && (
        <Button onClick={onAddDay} sx={{ minHeight: 120, border: '2px dashed', borderColor: 'divider', borderRadius: 3, color: 'text.secondary', gap: 1, letterSpacing: 0 }}>
          <AddIcon />{t('plans.add_day')}
        </Button>
      )}
    </Box>
  );
}
