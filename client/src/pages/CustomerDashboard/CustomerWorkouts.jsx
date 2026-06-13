import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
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
} from '@mui/material';
import {
  FitnessCenter as FitnessCenterIcon,
  BoltOutlined as BoltIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Lock as LockIcon,
  AddCircleOutlined as AddExerciseIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import toast from 'react-hot-toast';
import {
  useCustomerWorkoutLogs,
  useIsLoadingCustomerWorkouts,
  useFetchWorkoutLogs,
  useCreateWorkoutLog,
  useDeleteWorkoutLog,
} from '../../store/customer/workouts/customerWorkoutsSelectors';

// Mock coach plan — replace with GET /api/v1/coach/my-plan when ready
const MOCK_COACH_PLAN = [
  {
    id: 'plan-1',
    day: 'Monday',
    tag: 'Primary Session',
    exercises: [
      { name: 'Back Squat', sets: '4', reps: '6-8', weight: '75%', rest: '3 min' },
      { name: 'Bulgarian Split Squat', sets: '3', reps: '10/ea', rpe: '8', rest: '90s' },
    ],
  },
  {
    id: 'plan-2',
    day: 'Wednesday',
    tag: 'Push Volume',
    exercises: [
      { name: 'Bench Press', sets: '4', reps: '8-10', weight: '70%', rest: '2 min' },
      { name: 'Dumbbell Row', sets: '3', reps: '12', rpe: '7', rest: '90s' },
    ],
  },
  {
    id: 'plan-3',
    day: 'Friday',
    tag: 'Pull Day',
    exercises: [
      { name: 'Deadlift', sets: '3', reps: '5', weight: '80%', rest: '4 min' },
      { name: 'Pull-ups', sets: '4', reps: '8-10', rpe: '8', rest: '2 min' },
    ],
  },
];

const EMPTY_EXERCISE = { exerciseName: '', sets: '', reps: '', weight: '', notes: '' };

const SectionLabel = ({ children }) => (
  <Typography
    sx={{
      fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
      fontWeight: 800,
      fontSize: '0.65rem',
      letterSpacing: 2.5,
      textTransform: 'uppercase',
      color: 'text.disabled',
      mb: 2,
    }}
  >
    {children}
  </Typography>
);

const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
    fontSize: '0.85rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: '"Barlow Condensed", sans-serif',
    fontSize: '0.78rem',
    letterSpacing: 1,
    '&.Mui-focused': { color: getAccentColor(isDark) },
  },
});

const CustomerWorkouts = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const workoutLogs = useCustomerWorkoutLogs();
  const isLoading = useIsLoadingCustomerWorkouts();
  const fetchWorkoutLogs = useFetchWorkoutLogs();
  const createWorkoutLog = useCreateWorkoutLog();
  const deleteWorkoutLog = useDeleteWorkoutLog();

  const [modalOpen, setModalOpen] = useState(false);
  const [exercises, setExercises] = useState([{ ...EMPTY_EXERCISE }]);
  const [overallNotes, setOverallNotes] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchWorkoutLogs();
    // TODO: fetch coach plan → GET /api/v1/coach/my-plan
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpen = () => {
    setExercises([{ ...EMPTY_EXERCISE }]);
    setOverallNotes('');
    setSessionDate(new Date().toISOString().split('T')[0]);
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    setExercises([{ ...EMPTY_EXERCISE }]);
    setOverallNotes('');
  };

  const handleExerciseChange = (index, field) => (e) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, [field]: e.target.value } : ex))
    );
  };

  const handleAddExercise = () => {
    setExercises((prev) => [...prev, { ...EMPTY_EXERCISE }]);
  };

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
    setIsSaving(true);
    try {
      await createWorkoutLog({
        date: sessionDate,
        exercises: validExercises.map((ex) => ({
          exerciseName: ex.exerciseName.trim(),
          sets: ex.sets ? Number(ex.sets) : undefined,
          reps: ex.reps ? Number(ex.reps) : undefined,
          weight: ex.weight ? Number(ex.weight) : undefined,
          notes: ex.notes.trim() || undefined,
        })),
        overallNotes: overallNotes.trim() || undefined,
      });
      await fetchWorkoutLogs();
      toast.success('Session logged successfully');
      handleClose();
    } catch (err) {
      toast.error(err.message || 'Failed to log session');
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
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography
            sx={{
              fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
              fontWeight: 900,
              fontSize: { xs: '1.6rem', md: '2rem' },
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: 'text.primary',
            }}
          >
            WORKOUT HUB
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
              fontSize: '0.85rem',
              color: 'text.secondary',
              mt: 0.5,
            }}
          >
            Your plan + personal session log
          </Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          onClick={handleOpen}
          sx={{
            fontFamily: '"Barlow Condensed", sans-serif',
            fontWeight: 700,
            fontSize: '0.75rem',
            letterSpacing: 1.5,
            bgcolor: getAccentColor(isDark),
            color: isDark ? '#0A0A0A' : 'white',
            borderRadius: 2,
            px: 2,
            py: 1,
            boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`,
            '&:hover': { bgcolor: getAccentColor(isDark), opacity: 0.9 },
          }}
        >
          LOG SESSION
        </Button>
      </Box>

      <Grid container spacing={2.5}>
        {/* ─── Coach Plan (read-only) ─── */}
        <Grid item xs={12}>
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LockIcon sx={{ fontSize: '0.9rem', color: getAccentColor(isDark) }} />
              <SectionLabel>Weekly Plan — By Your Coach</SectionLabel>
            </Box>
            <Grid container spacing={2}>
              {MOCK_COACH_PLAN.map((day) => (
                <Grid item xs={12} md={4} key={day.id}>
                  <Box
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                      p: 2,
                      bgcolor: getLimeAlpha(isDark, 0.02),
                      height: '100%',
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                      <Typography
                        sx={{
                          fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                          fontWeight: 900,
                          fontSize: '0.9rem',
                          letterSpacing: 1.5,
                          textTransform: 'uppercase',
                          color: 'text.primary',
                        }}
                      >
                        {day.day}
                      </Typography>
                      <Chip
                        label={day.tag}
                        size="small"
                        sx={{
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          color: getAccentColor(isDark),
                          fontFamily: '"Barlow Condensed", sans-serif',
                          fontWeight: 700,
                          fontSize: '0.6rem',
                          letterSpacing: 1,
                        }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {day.exercises.map((ex, i) => (
                        <Box
                          key={i}
                          sx={{
                            p: 1.2,
                            borderRadius: 1.5,
                            border: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: '"Barlow Condensed", sans-serif',
                              fontWeight: 800,
                              fontSize: '0.8rem',
                              color: 'text.primary',
                              mb: 0.5,
                            }}
                          >
                            {ex.name}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
                            {ex.sets && (
                              <Chip label={`${ex.sets} sets`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: 'text.secondary', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem' }} />
                            )}
                            {ex.reps && (
                              <Chip label={`${ex.reps} reps`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: 'text.secondary', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem' }} />
                            )}
                            {ex.weight && (
                              <Chip label={ex.weight} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: getAccentColor(isDark), fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem' }} />
                            )}
                            {ex.rpe && (
                              <Chip label={`RPE ${ex.rpe}`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: 'text.secondary', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem' }} />
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Grid>

        {/* ─── My Session Logs ─── */}
        <Grid item xs={12}>
          <Box sx={cardSx}>
            <SectionLabel>My Session Logs</SectionLabel>
            {isLoading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={80} sx={skeletonSx} />
                ))}
              </Box>
            ) : workoutLogs.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {workoutLogs.map((log) => (
                  <Box
                    key={log._id}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: getLimeAlpha(isDark, 0.02),
                      '&:hover': { borderColor: getLimeAlpha(isDark, 0.15) },
                      transition: 'border-color 0.2s',
                    }}
                  >
                    {/* Session header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: log.exercises?.length > 0 ? 1.5 : 0 }}>
                      <Box>
                        <Typography
                          sx={{
                            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                            fontWeight: 800,
                            fontSize: '1rem',
                            letterSpacing: 1,
                            textTransform: 'uppercase',
                            color: 'text.primary',
                          }}
                        >
                          {log.exercises?.[0]?.exerciseName || 'Workout Session'}
                          {log.exercises?.length > 1 && (
                            <Typography component="span" sx={{ fontSize: '0.75rem', color: 'text.disabled', ml: 1, fontWeight: 600 }}>
                              +{log.exercises.length - 1} more
                            </Typography>
                          )}
                        </Typography>
                        <Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', mt: 0.2 }}>
                          {log.date
                            ? new Date(log.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                            : log.createdAt
                            ? new Date(log.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                            : '—'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={log.status === 'reviewed' ? 'REVIEWED' : 'PENDING'}
                          size="small"
                          sx={{
                            bgcolor: log.status === 'reviewed' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.04)',
                            color: log.status === 'reviewed' ? getAccentColor(isDark) : 'text.disabled',
                            fontFamily: '"Barlow Condensed", sans-serif',
                            fontWeight: 700,
                            fontSize: '0.6rem',
                            letterSpacing: 1,
                            border: '1px solid',
                            borderColor: log.status === 'reviewed' ? getLimeAlpha(isDark, 0.2) : 'divider',
                          }}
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

                    {/* Exercises list */}
                    {log.exercises?.length > 0 && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                        {log.exercises.map((ex, i) => (
                          <Box
                            key={i}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                              py: 0.8,
                              px: 1.2,
                              borderRadius: 1.5,
                              bgcolor: getLimeAlpha(isDark, 0.03),
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            <FitnessCenterIcon sx={{ fontSize: '0.9rem', color: getAccentColor(isDark), flexShrink: 0 }} />
                            <Typography
                              sx={{
                                fontFamily: '"Barlow Condensed", sans-serif',
                                fontWeight: 700,
                                fontSize: '0.82rem',
                                color: 'text.primary',
                                flex: 1,
                              }}
                            >
                              {ex.exerciseName}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
                              {ex.sets && <Chip label={`${ex.sets}×`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: 'text.secondary', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                              {ex.reps && <Chip label={`${ex.reps} reps`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: 'text.secondary', fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                              {ex.weight && <Chip icon={<BoltIcon sx={{ fontSize: '0.65rem !important' }} />} label={`${ex.weight}kg`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: getAccentColor(isDark), fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    )}

                    {/* Overall notes */}
                    {log.overallNotes && (
                      <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontStyle: 'italic', mt: 1, pl: 0.5 }}>
                        "{log.overallNotes}"
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <FitnessCenterIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mb: 2 }}>
                  No sessions logged yet
                </Typography>
                <Button
                  startIcon={<AddIcon />}
                  onClick={handleOpen}
                  sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, '&:hover': { bgcolor: getAccentColor(isDark), opacity: 0.9 } }}
                >
                  LOG YOUR FIRST SESSION
                </Button>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* ─── Log Session Modal ─── */}
      <Dialog
        open={modalOpen}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            ...getGlowStripe(isDark),
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: getLimeAlpha(isDark, 0.15),
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography sx={{ fontFamily: '"Barlow Condensed", "Oswald", sans-serif', fontWeight: 900, fontSize: '1.2rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            Log Session
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'text.disabled' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {/* Session date */}
          <TextField
            label="Session Date"
            type="date"
            value={sessionDate}
            onChange={(e) => setSessionDate(e.target.value)}
            size="small"
            sx={{ ...inputSx(isDark), mb: 3, width: 200 }}
            InputLabelProps={{ shrink: true }}
          />

          {/* Exercises */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
            {exercises.map((ex, index) => (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: getLimeAlpha(isDark, 0.1),
                  bgcolor: getLimeAlpha(isDark, 0.02),
                  position: 'relative',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 800, fontSize: '0.7rem', letterSpacing: 2, textTransform: 'uppercase', color: getAccentColor(isDark) }}>
                    Exercise {index + 1}
                  </Typography>
                  {exercises.length > 1 && (
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveExercise(index)}
                      sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: '#ef4444' } }}
                    >
                      <CloseIcon sx={{ fontSize: '0.9rem' }} />
                    </IconButton>
                  )}
                </Box>

                <TextField
                  label="Exercise Name *"
                  value={ex.exerciseName}
                  onChange={handleExerciseChange(index, 'exerciseName')}
                  fullWidth
                  size="small"
                  sx={{ ...inputSx(isDark), mb: 1.5 }}
                />

                <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
                  <TextField label="Sets" type="number" value={ex.sets} onChange={handleExerciseChange(index, 'sets')} size="small" sx={inputSx(isDark)} />
                  <TextField label="Reps" type="number" value={ex.reps} onChange={handleExerciseChange(index, 'reps')} size="small" sx={inputSx(isDark)} />
                  <TextField label="Weight (kg)" type="number" value={ex.weight} onChange={handleExerciseChange(index, 'weight')} size="small" sx={inputSx(isDark)} />
                </Box>

                <TextField
                  label="Notes (optional)"
                  value={ex.notes}
                  onChange={handleExerciseChange(index, 'notes')}
                  fullWidth
                  size="small"
                  sx={inputSx(isDark)}
                />
              </Box>
            ))}
          </Box>

          {/* Add exercise button */}
          <Button
            startIcon={<AddExerciseIcon />}
            onClick={handleAddExercise}
            sx={{
              fontFamily: '"Barlow Condensed", sans-serif',
              fontWeight: 700,
              fontSize: '0.72rem',
              letterSpacing: 1.5,
              color: getAccentColor(isDark),
              border: '1px dashed',
              borderColor: getLimeAlpha(isDark, 0.2),
              borderRadius: 2,
              px: 2,
              py: 1,
              width: '100%',
              mb: 2,
              '&:hover': { borderColor: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.04) },
            }}
          >
            ADD ANOTHER EXERCISE
          </Button>

          <Divider sx={{ mb: 2, opacity: 0.1 }} />

          {/* Overall notes */}
          <TextField
            label="Session Notes (optional)"
            multiline
            rows={2}
            value={overallNotes}
            onChange={(e) => setOverallNotes(e.target.value)}
            fullWidth
            placeholder="How did the session go overall?"
            sx={inputSx(isDark)}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={handleClose}
            disabled={isSaving}
            sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 2 }}
          >
            CANCEL
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2, '&:hover': { bgcolor: getAccentColor(isDark), opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}
          >
            {isSaving ? 'SAVING...' : 'SAVE SESSION'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerWorkouts;