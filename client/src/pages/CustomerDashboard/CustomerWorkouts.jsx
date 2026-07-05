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
  useCustomerWorkoutsError,
  useFetchWorkoutLogs,
  useFetchWorkoutPlan,
  useCreateWorkoutLog,
  useDeleteWorkoutLog,
} from '../../store/customer/workouts/customerWorkoutsSelectors';
import {
  useCustomerActivePlan,
  useIsLoadingCustomerPlans,
  useCustomerPlansError,
  useFetchCustomerPlans,
} from '../../store/customer/plans/customerPlansSelectors';
import Alert from '@mui/material/Alert';

const EMPTY_EXERCISE = { exerciseName: '', sets: '', reps: '', weight: '', notes: '' };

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

  const workoutLogs     = useCustomerWorkoutLogs();
  const workoutPlan     = useCustomerWorkoutPlan();
  const isLoading       = useIsLoadingCustomerWorkouts();
  const isLoadingPlan   = useIsLoadingCustomerPlan();
  const fetchWorkoutLogs = useFetchWorkoutLogs();
  const fetchWorkoutPlan = useFetchWorkoutPlan();
  const createWorkoutLog = useCreateWorkoutLog();
  const deleteWorkoutLog = useDeleteWorkoutLog();
  const workoutsError    = useCustomerWorkoutsError();

  const activeMacroPlan  = useCustomerActivePlan();
  const isLoadingMacroPlan = useIsLoadingCustomerPlans();
  const macroPlanError   = useCustomerPlansError();
  const fetchCustomerPlans = useFetchCustomerPlans();

  const [modalOpen, setModalOpen]     = useState(false);
  const [exercises, setExercises]     = useState([{ ...EMPTY_EXERCISE }]);
  const [overallNotes, setOverallNotes] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSaving, setIsSaving]       = useState(false);
  const [deletingId, setDeletingId]   = useState(null);

  useEffect(() => {
    fetchWorkoutLogs();
    fetchWorkoutPlan();
    fetchCustomerPlans();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const activeWorkoutPlan = activeMacroPlan?.workoutPlanId || workoutPlan;
  const isPlanLoading = isLoadingPlan || isLoadingMacroPlan;
  const displayError = workoutsError || macroPlanError;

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
    setIsSaving(true);
    try {
      await createWorkoutLog({
        date: sessionDate,
        exercises: validExercises.map((ex) => ({
          exerciseName: ex.exerciseName.trim(),
          sets:   ex.sets   ? Number(ex.sets)   : undefined,
          reps:   ex.reps   ? Number(ex.reps)   : undefined,
          weight: ex.weight ? Number(ex.weight) : undefined,
          notes:  ex.notes.trim() || undefined,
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
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: { xs: '1.6rem', md: '2rem' }, letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            WORKOUT HUB
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Your plan + personal session log
          </Typography>
        </Box>
        <Button
          startIcon={<AddIcon />}
          onClick={handleOpen}
          sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, py: 1, boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
        >
          LOG SESSION
        </Button>
      </Box>

      <Grid container spacing={2.5}>


        {/* Coach Plan */}
        <Grid item xs={12}>
          {displayError && (
            <Alert severity="error" sx={{ mb: 2, fontFamily: FONT }}>
              {displayError}
            </Alert>
          )}
          {isPlanLoading ? (
            <Skeleton variant="rounded" height={200} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LockIcon sx={{ fontSize: '0.9rem', color: accent }} />
                <SectionLabel>Weekly Plan — By Your Coach</SectionLabel>
                {activeWorkoutPlan && (
                  <Chip
                    label={activeWorkoutPlan.status?.toUpperCase() || 'ACTIVE'}
                    size="small"
                    sx={{ ml: 'auto', bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }}
                  />
                )}
              </Box>

              {activeWorkoutPlan ? (
                <Box>
                  {/* Plan header */}
                  <Box sx={{ mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                      {activeWorkoutPlan.title}
                    </Typography>
                    {activeWorkoutPlan.description && (
                      <Typography sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>
                        {activeWorkoutPlan.description}
                      </Typography>
                    )}
                    <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                      {activeWorkoutPlan.startDate && (
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                          Start: {new Date(activeWorkoutPlan.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Typography>
                      )}
                      {activeWorkoutPlan.endDate && (
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                          End: {new Date(activeWorkoutPlan.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {/* Grouped Exercises by Day */}
                  <Grid container spacing={2}>
                    {Object.entries(
                      (activeWorkoutPlan.exercises || []).reduce((acc, ex) => {
                        const day = ex.day || 'General';
                        if (!acc[day]) acc[day] = [];
                        acc[day].push(ex);
                        return acc;
                      }, {})
                    ).sort(([dayA], [dayB]) => {
                      const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                      const idxA = order.indexOf(dayA) === -1 ? 99 : order.indexOf(dayA);
                      const idxB = order.indexOf(dayB) === -1 ? 99 : order.indexOf(dayB);
                      return idxA - idxB;
                    }).map(([day, dayExercises]) => (
                      <Grid item xs={12} key={day}>
                        <Box sx={{ mb: 1, mt: 1 }}>
                          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.9rem', color: accent, letterSpacing: 1, textTransform: 'uppercase' }}>
                            {day}
                          </Typography>
                        </Box>
                        <Grid container spacing={1.5}>
                          {dayExercises.map((ex, i) => (
                            <Grid item xs={12} sm={6} md={4} key={i}>
                              <Box
                                sx={{
                                  p: 1.5,
                                  borderRadius: 2,
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  bgcolor: getLimeAlpha(isDark, 0.02),
                                }}
                              >
                                <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.82rem', color: 'text.primary', mb: 0.8, textTransform: 'uppercase' }}>
                                  {ex.exerciseName}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
                                  {ex.sets && (
                                    <Chip label={`${ex.sets} sets`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: 'text.secondary', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem' }} />
                                  )}
                                  {ex.reps && (
                                    <Chip label={`${ex.reps} reps`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: 'text.secondary', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem' }} />
                                  )}
                                  {ex.targetWeight && (
                                    <Chip label={`${ex.targetWeight}kg`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.06), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem' }} />
                                  )}
                                </Box>
                                {ex.notes && (
                                  <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', mt: 0.8, fontStyle: 'italic' }}>
                                    {ex.notes}
                                  </Typography>
                                )}
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </Grid>
                    ))}
                  </Grid>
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
        </Grid>

        {/* Session Logs */}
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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: log.exercises?.length > 0 ? 1.5 : 0 }}>
                      <Box>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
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
                            color: log.status === 'reviewed' ? accent : 'text.disabled',
                            fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1,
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

                    {log.exercises?.length > 0 && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                        {log.exercises.map((ex, i) => (
                          <Box
                            key={i}
                            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.8, px: 1.2, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.03), border: '1px solid', borderColor: 'divider' }}
                          >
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
            ) : (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <FitnessCenterIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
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
        </Grid>
      </Grid>

      {/* Log Session Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15), borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.2rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            Log Session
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
                  <TextField label="Sets"        type="number" value={ex.sets}   onChange={handleExerciseChange(index, 'sets')}   size="small" sx={inputSx(isDark)} />
                  <TextField label="Reps"        type="number" value={ex.reps}   onChange={handleExerciseChange(index, 'reps')}   size="small" sx={inputSx(isDark)} />
                  <TextField label="Weight (kg)" type="number" value={ex.weight} onChange={handleExerciseChange(index, 'weight')} size="small" sx={inputSx(isDark)} />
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
            {isSaving ? 'SAVING...' : 'SAVE SESSION'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerWorkouts;