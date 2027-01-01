import { useEffect, useMemo, useState } from 'react';
import { Box, Button, IconButton, Menu, MenuItem, Skeleton, TextField, Typography } from '@mui/material';
import { Add as AddIcon, DragIndicator as DragIcon, Edit as EditIcon } from '@mui/icons-material';
import { useDraggable } from '@dnd-kit/core';
import toast from 'react-hot-toast';
import { useLanguage } from '../../../context/LanguageContext';
import { addStarterExercisesService, fetchExercisesService } from '../../../services/exercises.service';
import EmptyState from '../../ui/EmptyState';
import SectionLabel from '../../ui/SectionLabel';
import ExerciseDialog from './ExerciseDialog';
import { CATEGORIES, MUSCLE_GROUPS } from './exerciseOptions';

const LibraryItem = ({ exercise, onClick, onEdit }) => {
  const { t, lang } = useLanguage();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${exercise._id}`, data: { exercise }, disabled: exercise.isArchived,
  });
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 2, opacity: isDragging || exercise.isArchived ? 0.5 : 1, '&:hover': { borderColor: 'primary.main' } }}>
      <Box ref={setNodeRef} {...attributes} {...listeners} onClick={onClick} sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0, p: 1, cursor: 'grab' }}>
        <DragIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.82rem' }}>{(lang === 'ar' && exercise.nameAr) || exercise.name}</Typography>
          <Typography noWrap sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>{t(`exercises.muscle_${exercise.muscleGroup}`)} · {t(`exercises.category_${exercise.category}`)}</Typography>
        </Box>
      </Box>
      <IconButton size="small" aria-label={t('exercises.edit')} onClick={onEdit}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
    </Box>
  );
};

/** The coach's own exercises. Drag one onto a day, or tap it and choose the day. */
export default function ExerciseLibrary({ days, onAdd }) {
  const { t } = useLanguage();
  const [exercises, setExercises] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    fetchExercisesService().then(setExercises).catch(() => { setExercises([]); toast.error(t('exercises.load_failed')); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => {
    const words = search.trim().toLowerCase();
    return (exercises ?? []).filter((e) =>
      e.isArchived === (filter === 'archived')
      && (['all', 'archived', e.category, e.muscleGroup].includes(filter))
      && (!words || e.name.toLowerCase().includes(words) || e.nameAr?.includes(words)));
  }, [exercises, search, filter]);

  const handleSaved = (saved) => {
    setExercises((list) => [...list.filter((e) => e._id !== saved._id), saved].sort((a, b) => a.name.localeCompare(b.name)));
    setEditing(null);
  };
  const addStarter = () => addStarterExercisesService().then(setExercises).catch(() => toast.error(t('plans.failed')));
  const add = (dayKey) => { onAdd(picked.exercise, dayKey); setPicked(null); };
  const pick = (e, exercise) => {
    if (exercise.isArchived) setEditing(exercise);
    else if (days.length === 0) onAdd(exercise);
    else setPicked({ exercise, anchor: e.currentTarget });
  };

  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', alignSelf: 'start' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <SectionLabel sx={{ mb: 0 }}>{t('exercises.library')}</SectionLabel>
        <Button size="small" onClick={() => setEditing({})} sx={{ py: 0.5, fontSize: '0.72rem', letterSpacing: 0, gap: 0.5 }}><AddIcon sx={{ fontSize: 16 }} />{t('exercises.new')}</Button>
      </Box>
      <TextField fullWidth size="small" placeholder={t('exercises.search')} value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mb: 1 }} />
      <TextField select fullWidth size="small" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ mb: 1.5 }} slotProps={{ htmlInput: { 'aria-label': t('exercises.filter') } }}>
        <MenuItem value="all">{t('exercises.all')}</MenuItem>
        {MUSCLE_GROUPS.map((m) => <MenuItem key={m} value={m}>{t(`exercises.muscle_${m}`)}</MenuItem>)}
        {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{t(`exercises.category_${c}`)}</MenuItem>)}
        <MenuItem value="archived">{t('exercises.archived')}</MenuItem>
      </TextField>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.74rem', mb: 1.5 }}>{t('exercises.hint')}</Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: { xs: 260, lg: 560 }, overflowY: 'auto' }}>
        {!exercises && [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={46} />)}
        {exercises?.length === 0 && (
          <EmptyState compact title={t('exercises.empty')} subtitle={t('exercises.empty_hint')} action={<Button variant="contained" size="small" onClick={addStarter} sx={{ py: 1, letterSpacing: 0 }}>{t('exercises.starter')}</Button>} />
        )}
        {exercises?.length > 0 && shown.length === 0 && <Typography sx={{ color: 'text.secondary', fontSize: '0.8rem', py: 2, textAlign: 'center' }}>{t('exercises.no_match')}</Typography>}
        {shown.map((exercise) => <LibraryItem key={exercise._id} exercise={exercise} onClick={(e) => pick(e, exercise)} onEdit={() => setEditing(exercise)} />)}
      </Box>

      <Menu anchorEl={picked?.anchor} open={Boolean(picked)} onClose={() => setPicked(null)}>
        {days.map((d) => <MenuItem key={d.key} onClick={() => add(d.key)}>{t('exercises.add_to', { day: t(`plans.days.${d.day}`) })}</MenuItem>)}
      </Menu>
      {editing && <ExerciseDialog exercise={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
    </Box>
  );
}
