import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { useLanguage } from '../../../context/LanguageContext';
import { saveExerciseService } from '../../../services/exercises.service';
import { CATEGORIES, MUSCLE_GROUPS } from './exerciseOptions';

/** Adds an exercise to the library or changes one. Mounted only while it is open. */
export default function ExerciseDialog({ exercise, onClose, onSaved }) {
  const { t, isRTL } = useLanguage();
  const [form, setForm] = useState({
    name: exercise.name ?? '', nameAr: exercise.nameAr ?? '', muscleGroup: exercise.muscleGroup ?? '',
    category: exercise.category ?? 'strength', mediaUrl: exercise.mediaUrl ?? '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const field = (key, props) => ({ size: 'small', label: t(`exercises.${key}`), value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), ...props });

  const save = async (changes) => {
    setIsSaving(true);
    setError('');
    try {
      onSaved(await saveExerciseService({ _id: exercise._id, ...changes }));
    } catch (err) {
      const { status } = err?.response ?? {};
      setError(t(status === 409 ? 'exercises.exists' : status === 400 ? 'exercises.invalid' : 'plans.failed'));
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth dir={isRTL ? 'rtl' : 'ltr'}>
      <form onSubmit={(e) => { e.preventDefault(); save(form); }}>
        <DialogTitle sx={{ fontWeight: 900 }}>{t(exercise._id ? 'exercises.edit' : 'exercises.add')}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, '&&': { pt: 1 } }}>
          <TextField {...field('name', { required: true })} slotProps={{ htmlInput: { minLength: 2, maxLength: 100 } }} />
          <TextField {...field('nameAr')} slotProps={{ htmlInput: { maxLength: 100, dir: 'rtl' } }} />
          <TextField select {...field('muscleGroup', { required: true })}>
            {MUSCLE_GROUPS.map((m) => <MenuItem key={m} value={m}>{t(`exercises.muscle_${m}`)}</MenuItem>)}
          </TextField>
          <TextField select {...field('category', { required: true })}>
            {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{t(`exercises.category_${c}`)}</MenuItem>)}
          </TextField>
          <TextField {...field('mediaUrl', { type: 'url', placeholder: 'https://', helperText: t('exercises.mediaUrl_hint') })} slotProps={{ htmlInput: { dir: 'ltr', maxLength: 500 } }} />
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          {exercise._id && (
            <Button color={exercise.isArchived ? 'primary' : 'error'} disabled={isSaving} onClick={() => save({ isArchived: !exercise.isArchived })} sx={{ py: 1, marginInlineEnd: 'auto' }}>
              {t(exercise.isArchived ? 'exercises.restore' : 'exercises.archive')}
            </Button>
          )}
          <Button onClick={onClose} sx={{ py: 1, color: 'text.secondary' }}>{t('plans.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={isSaving} sx={{ py: 1 }}>{t('exercises.save')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
