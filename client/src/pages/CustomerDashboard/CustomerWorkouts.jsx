import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Skeleton,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Divider,
  InputAdornment,
} from '@mui/material';
import {
  FitnessCenter as FitnessCenterIcon,
  BoltOutlined as BoltIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Lock as LockIcon,
  AddCircleOutlined as AddExerciseIcon,
  EventNote as EventNoteIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import toast from 'react-hot-toast';
import {
  useCustomerWorkoutLogs,
  useCustomerWorkoutPlan,
  useIsLoadingCustomerWorkouts,
  useIsLoadingCustomerPlan,
  useFetchWorkoutLogs,
  useFetchWorkoutPlan,
  useCreateWorkoutLog,
  useUpdateWorkoutLog,
  useDeleteWorkoutLog,
} from '../../store/customer/workouts/customerWorkoutsSelectors';

const EMPTY_EXERCISE = { exerciseName: '', sets: 3, reps: 10, weight: 0, notes: '' };

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const formatDayLabel = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
};

const PlanStatBlock = ({ label, val }) => (
  <Box sx={{ p: 0.8, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
    <Typography sx={{ fontSize: '0.55rem', fontWeight: 800, color: 'text.disabled', letterSpacing: 1, fontFamily: FONT, display: 'block' }}>
      {label}
    </Typography>
    <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.85rem', color: 'text.primary' }}>
      {val}
    </Typography>
  </Box>
);

const PlanExerciseCard = ({ ex, isDark }) => (
  <Box sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02) }}>
    <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.85rem', color: 'text.primary', textTransform: 'uppercase', mb: 1 }}>
      {ex.exerciseName}
    </Typography>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.8 }}>
      <PlanStatBlock label="SETS" val={ex.sets ?? '—'} />
      <PlanStatBlock label="REPS" val={ex.reps ?? '—'} />
      <PlanStatBlock label="WEIGHT" val={ex.targetWeight ? `${ex.targetWeight}kg` : '—'} />
    </Box>
    {ex.notes && (
      <Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', mt: 1, fontStyle: 'italic' }}>
        {ex.notes}
      </Typography>
    )}
  </Box>
);

const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: FONT,
    fontSize: '0.85rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: FONT,
    fontSize: '0.78rem',
    letterSpacing: 1,
    '&.Mui-focused': { color: getAccentColor(isDark) },
  },
});

const CustomerWorkouts = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const workoutLogs      = useCustomerWorkoutLogs();
  const workoutPlan      = useCustomerWorkoutPlan();
  const isLoading        = useIsLoadingCustomerWorkouts();
  const isLoadingPlan    = useIsLoadingCustomerPlan();
  const fetchWorkoutLogs = useFetchWorkoutLogs();
  const fetchWorkoutPlan = useFetchWorkoutPlan();
  const createWorkoutLog = useCreateWorkoutLog();
  const updateWorkoutLog = useUpdateWorkoutLog();
  const deleteWorkoutLog = useDeleteWorkoutLog();

  const [modalOpen, setModalOpen]           = useState(false);
  const [exercises, setExercises]           = useState([{ ...EMPTY_EXERCISE }]);
  const [overallNotes, setOverallNotes]     = useState('');
  const [sessionDate, setSessionDate]       = useState(new Date().toISOString().split('T')[0]);
  const [isSaving, setIsSaving]             = useState(false);
  const [deletingId, setDeletingId]         = useState(null);
  const [editingLogId, setEditingLogId]     = useState(null);

  const sessionsByDay = useMemo(() => {
    if (!workoutPlan?.exercises?.length) return [];
    const hasAnyDay = workoutPlan.exercises.some((ex) => ex.day);
    if (!hasAnyDay) return [];
    const map = {};
    workoutPlan.exercises.forEach((ex) => {
      const d = ex.day || 'Unscheduled';
      if (!map[d]) map[d] = [];
      map[d].push(ex);
    });
    const ordered = DAYS_OF_WEEK.filter((d) => map[d]).map((d) => ({ day: d, exercises: map[d] }));
    if (map['Unscheduled']) ordered.push({ day: 'Unscheduled', exercises: map['Unscheduled'] });
    return ordered;
  }, [workoutPlan]);

  const logsByDay = useMemo(() => {
    const map = {};
    workoutLogs.forEach((log) => {
      const raw = log.date || log.createdAt;
      const key = raw ? new Date(raw).toDateString() : 'Unknown';
      if (!map[key]) map[key] = { key, raw, logs: [] };
      map[key].logs.push(log);
    });
    return Object.values(map).sort((a, b) => new Date(b.raw) - new Date(a.raw));
  }, [workoutLogs]);

  useEffect(() => {
    fetchWorkoutLogs();
    fetchWorkoutPlan();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpen = () => {
    setEditingLogId(null);
    setExercises([{ ...EMPTY_EXERCISE }]);
    setOverallNotes('');
    setSessionDate(new Date().toISOString().split('T')[0]);
    setModalOpen(true);
  };

  const handleOpenEdit = (log) => {
    setEditingLogId(log._id);
    setExercises(
      log.exercises?.length
        ? log.exercises.map((ex) => ({
            exerciseName: ex.exerciseName || '',
            sets:   ex.sets   != null ? String(ex.sets)   : '',
            reps:   ex.reps   != null ? String(ex.reps)   : '',
            weight: ex.weight != null ? String(ex.weight) : '',
            notes:  ex.notes || '',
          }))
        : [{ ...EMPTY_EXERCISE }]
    );
    setOverallNotes(log.overallNotes || '');
    setSessionDate(
      log.date
        ? new Date(log.date).toISOString().split('T')[0]
        : log.createdAt
        ? new Date(log.createdAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0]
    );
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    setEditingLogId(null);
    setExercises([{ ...EMPTY_EXERCISE }]);
    setOverallNotes('');
  };

  const handleExerciseChange = (index, field) => (e) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, [field]: e.target.value } : ex))
    );
  };

  const handleAddExercise = () => setExercises((prev) => [...prev, { ...EMPTY_EXERCISE }]);

  const handleRemoveExercise = (index) => {
    if (exercises.length === 1) return;
    setExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const validExercises = exercises.filter((ex) => ex.exerciseName.trim());
    if (validExercises.length === 0) {
      toast.error('Add at least one exercise');
      return;
    }
    for (const ex of validExercises) {
      if (ex.sets !== '' && ex.sets != null && Number(ex.sets) < 1) {
        toast.error('Sets must be at least 1'); return;
      }
      if (ex.reps !== '' && ex.reps != null && Number(ex.reps) < 1) {
        toast.error('Reps must be at least 1'); return;
      }
      if (ex.weight !== '' && ex.weight != null && Number(ex.weight) < 0) {
        toast.error('Weight cannot be negative'); return;
      }
    }
    setIsSaving(true);
    try {
      const payload = {
        date: sessionDate,
        exercises: validExercises.map((ex) => ({
          exerciseName: ex.exerciseName.trim(),
          sets:   ex.sets   ? Number(ex.sets)   : undefined,
          reps:   ex.reps   ? Number(ex.reps)   : undefined,
          weight: ex.weight ? Number(ex.weight) : undefined,
          notes:  ex.notes.trim() || undefined,
        })),
        overallNotes: overallNotes.trim() || undefined,
      };

      if (editingLogId) {
        await updateWorkoutLog(editingLogId, payload);
        toast.success('Session updated successfully');
      } else {
        await createWorkoutLog(payload);
        toast.success('Session logged successfully');
      }

      await fetchWorkoutLogs();
      handleClose();
    } catch (err) {
      toast.error(err.message || 'Failed to save session');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteWorkoutLog(id);
      toast.success('Session deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete session');
    } finally {
      setDeletingId(null);
    }
  };

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    display: 'flex',
    flexDirection: 'column',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            WORKOUT HUB
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Your plan + personal session log
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
          </Box>
          <Button
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, py: 1, boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
          >
            LOG SESSION
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* Coach Plan */}
        {isLoadingPlan ? (
          <Skeleton variant="rounded" height={200} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LockIcon sx={{ fontSize: '0.9rem', color: accent }} />
              <SectionLabel>Weekly Plan — By Your Coach</SectionLabel>
              {workoutPlan && (
                <Chip
                  label={workoutPlan.status?.toUpperCase() || 'ACTIVE'}
                  size="small"
                  sx={{ ml: 'auto', bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }}
                />
              )}
            </Box>

            {workoutPlan ? (
              <Box>
                <Box sx={{ mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                    {workoutPlan.title}
                  </Typography>
                  {workoutPlan.description && (
                    <Typography sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>
                      {workoutPlan.description}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                    {workoutPlan.startDate && (
                      <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                        Start: {new Date(workoutPlan.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Typography>
                    )}
                    {workoutPlan.endDate && (
                      <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                        End: {new Date(workoutPlan.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Typography>
                    )}
                  </Box>
                </Box>

                {sessionsByDay.length > 0 ? (
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 2 }}>
                    {sessionsByDay.map(({ day, exercises: dayExercises }) => (
                      <Box key={day} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, bgcolor: getLimeAlpha(isDark, 0.015) }}>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 2, textTransform: 'uppercase', color: accent, mb: 1.5, pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                          {day}
                          <Typography component="span" sx={{ color: 'text.disabled', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, ml: 0.8 }}>
                            · {dayExercises.length}
                          </Typography>
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                          {dayExercises.map((ex, i) => (
                            <PlanExerciseCard key={i} ex={ex} isDark={isDark} />
                          ))}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 1.5 }}>
                    {workoutPlan.exercises?.map((ex, i) => (
                      <PlanExerciseCard key={i} ex={ex} isDark={isDark} />
                    ))}
                  </Box>
                )}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <EventNoteIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                  No plan assigned yet
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.disabled', mt: 0.5 }}>
                  Your coach will assign a workout plan once you're linked
                </Typography>
              </Box>
            )}
          </Box>
        )}

        {/* Session Logs — grouped by day */}
        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <SectionLabel>My Session Logs</SectionLabel>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" height={120} sx={skeletonSx} />
            ))}
          </Box>
        ) : logsByDay.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <SectionLabel>My Session Logs</SectionLabel>
            {logsByDay.map(({ key: dayKey, raw, logs: dayLogs }) => (
              <Box key={dayKey} sx={cardSx}>
                {/* Day header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase', color: accent }}>
                    {formatDayLabel(raw)}
                  </Typography>
                  <Typography sx={{ ml: 'auto', fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                    {dayLogs.length} session{dayLogs.length > 1 ? 's' : ''}
                  </Typography>
                </Box>

                {/* Logs for this day */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {dayLogs.map((log) => (
                    <Box
                      key={log._id}
                      sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02), '&:hover': { borderColor: getLimeAlpha(isDark, 0.15) }, transition: 'border-color 0.2s' }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: log.exercises?.length > 0 ? 1.5 : 0 }}>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                          {log.exercises?.[0]?.exerciseName || 'Workout Session'}
                          {log.exercises?.length > 1 && (
                            <Typography component="span" sx={{ fontSize: '0.75rem', color: 'text.disabled', ml: 1, fontWeight: 600 }}>
                              +{log.exercises.length - 1} more
                            </Typography>
                          )}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={log.status === 'reviewed' ? 'REVIEWED' : 'PENDING'}
                            size="small"
                            sx={{ bgcolor: log.status === 'reviewed' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.04)', color: log.status === 'reviewed' ? accent : 'text.disabled', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, border: '1px solid', borderColor: log.status === 'reviewed' ? getLimeAlpha(isDark, 0.2) : 'divider' }}
                          />
                          <IconButton
                            onClick={() => handleDelete(log._id)}
                            disabled={deletingId === log._id}
                            size="small"
                            sx={{ color: 'text.disabled', '&:hover': { color: '#ef4444', bgcolor: 'rgba(239,68,68,0.08)' } }}
                          >
                            <DeleteIcon sx={{ fontSize: '1rem' }} />
                          </IconButton>
                        </Box>
                      </Box>

                      {log.exercises?.length > 0 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                          {log.exercises.map((ex, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.8, px: 1.2, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.03), border: '1px solid', borderColor: 'divider' }}>
                              <FitnessCenterIcon sx={{ fontSize: '0.9rem', color: accent, flexShrink: 0 }} />
                              <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.82rem', color: 'text.primary', flex: 1 }}>
                                {ex.exerciseName}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
                                {ex.sets   && <Chip label={`${ex.sets}×`}       size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: 'text.secondary', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                                {ex.reps   && <Chip label={`${ex.reps} reps`}   size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: 'text.secondary', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                                {ex.weight && <Chip icon={<BoltIcon sx={{ fontSize: '0.65rem !important' }} />} label={`${ex.weight}kg`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      )}

                      {log.overallNotes && (
                        <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontStyle: 'italic', mt: 1, pl: 0.5 }}>
                          "{log.overallNotes}"
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Box sx={{ ...cardSx, textAlign: 'center', py: 6 }}>
            <SectionLabel>My Session Logs</SectionLabel>
            <FitnessCenterIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1, mt: 2 }} />
            <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mb: 2 }}>
              No sessions logged yet
            </Typography>
            <Button
              startIcon={<AddIcon />}
              onClick={handleOpen}
              sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
            >
              LOG YOUR FIRST SESSION
            </Button>
          </Box>
        )}
      </Box>

      {/* Log/Edit Session Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15), borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.2rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            {editingLogId ? 'Edit Session' : 'Log Session'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'text.disabled' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <TextField
            label="Session Date"
            type="date"
            value={sessionDate}
            onChange={(e) => setSessionDate(e.target.value)}
            size="small"
            sx={{ ...inputSx(isDark), mb: 3, width: 200 }}
            InputLabelProps={{ shrink: true }}
          />

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
            {exercises.map((ex, index) => (
              <Box
                key={index}
                sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.1), bgcolor: getLimeAlpha(isDark, 0.02) }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.7rem', letterSpacing: 2, textTransform: 'uppercase', color: accent }}>
                    Exercise {index + 1}
                  </Typography>
                  {exercises.length > 1 && (
                    <IconButton size="small" onClick={() => handleRemoveExercise(index)} sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: '#ef4444' } }}>
                      <CloseIcon sx={{ fontSize: '0.9rem' }} />
                    </IconButton>
                  )}
                </Box>
                <TextField label="Exercise Name *" value={ex.exerciseName} onChange={handleExerciseChange(index, 'exerciseName')} fullWidth size="small" sx={{ ...inputSx(isDark), mb: 1.5 }} />
                <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
                  <TextField
                    label="Sets" type="number" value={ex.sets}
                    onChange={handleExerciseChange(index, 'sets')}
                    size="small" sx={inputSx(isDark)}
                    inputProps={{ min: 1, step: 1 }}
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>×</Typography></InputAdornment> }}
                  />
                  <TextField
                    label="Reps" type="number" value={ex.reps}
                    onChange={handleExerciseChange(index, 'reps')}
                    size="small" sx={inputSx(isDark)}
                    inputProps={{ min: 1, step: 1 }}
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>reps</Typography></InputAdornment> }}
                  />
                  <TextField
                    label="Weight" type="number" value={ex.weight}
                    onChange={handleExerciseChange(index, 'weight')}
                    size="small" sx={inputSx(isDark)}
                    inputProps={{ min: 0, step: 0.5 }}
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>kg</Typography></InputAdornment> }}
                  />
                </Box>
                <TextField label="Notes (optional)" value={ex.notes} onChange={handleExerciseChange(index, 'notes')} fullWidth size="small" sx={inputSx(isDark)} />
              </Box>
            ))}
          </Box>

          <Button
            startIcon={<AddExerciseIcon />}
            onClick={handleAddExercise}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.72rem', letterSpacing: 1.5, color: accent, border: '1px dashed', borderColor: getLimeAlpha(isDark, 0.2), borderRadius: 2, px: 2, py: 1, width: '100%', mb: 2, '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.04) } }}
          >
            ADD ANOTHER EXERCISE
          </Button>

          <Divider sx={{ mb: 2, opacity: 0.1 }} />

          <TextField
            label="Session Notes (optional)"
            multiline rows={2}
            value={overallNotes}
            onChange={(e) => setOverallNotes(e.target.value)}
            fullWidth
            placeholder="How did the session go overall?"
            sx={inputSx(isDark)}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={handleClose} disabled={isSaving} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 2 }}>
            CANCEL
          </Button>
          <Button onClick={handleSave} disabled={isSaving} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}>
            {isSaving ? 'SAVING...' : editingLogId ? 'UPDATE SESSION' : 'SAVE SESSION'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerWorkouts;
