import { useState, useCallback, useMemo, useEffect } from 'react';
import { Box, Typography, Button, CircularProgress, Menu, MenuItem, Avatar, useTheme, Chip } from '@mui/material';
import { Save as SaveIcon, Send as SendIcon, ArrowDropDown, CheckCircle as CheckIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors, closestCenter,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';
import useClientsStore from '../../store/coach/clients/clientsStore';

import ExerciseLibrary from '../../components/coach-dashboard/workouts/ExerciseLibrary';
import WorkoutPlanner from '../../components/coach-dashboard/workouts/WorkoutPlanner';
import AddExerciseModal from '../../components/coach-dashboard/workouts/AddExerciseModal';
import EditExerciseModal from '../../components/coach-dashboard/workouts/EditExerciseModal';

// ── Constants ─────────────────────────────────────────────────────────────────

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const EXERCISE_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'strength', label: 'Strength' },
  { key: 'hypertrophy', label: 'Hypertrophy' },
  { key: 'mobility', label: 'Mobility' },
  { key: 'flexibility', label: 'Flexibility' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'endurance', label: 'Endurance' },
];

const INITIAL_EXERCISES = [
  { id: 'ex-1', name: 'Back Squat', target: 'Lower Body / Compound', category: 'strength', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-2', name: 'Bench Press', target: 'Upper Body / Push', category: 'strength', img: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-3', name: 'Dumbbell Row', target: 'Upper Body / Pull', category: 'hypertrophy', img: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-4', name: 'Hip Flexor Stretch', target: 'Mobility / Hips', category: 'mobility', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-5', name: 'Hamstring Stretch', target: 'Flexibility / Legs', category: 'flexibility', img: 'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-6', name: 'Jump Rope', target: 'Cardio / Full Body', category: 'cardio', img: 'https://images.unsplash.com/photo-1434682881908-b43d0467b798?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-7', name: 'Long Distance Run', target: 'Endurance / Cardio', category: 'endurance', img: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&q=80&w=200' },
  { id: 'ex-8', name: 'Bulgarian Split Squat', target: 'Lower Body / Unilateral', category: 'hypertrophy', img: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&q=80&w=200' },
];

// ── Data helpers ──────────────────────────────────────────────────────────────

// Converts workout PLANS from the store into planner session shape
const buildSessionsFromPlans = (plans) =>
  plans.map((plan, i) => ({
    id: plan._id,
    day: DAYS_OF_WEEK[i % 7],
    tag: plan.title || 'Assigned Plan',
    workouts: (plan.exercises || []).map((ex, idx) => ({
      uid: `${plan._id}-${idx}`,
      _id: plan._id,
      name: ex.exerciseName,
      technique: ex.notes || '',
      stats: [
        { label: 'Sets', val: String(ex.sets || '—') },
        { label: 'Reps', val: String(ex.reps || '—') },
        { label: 'Weight', val: ex.targetWeight ? `${ex.targetWeight}kg` : '—' },
        { label: 'RPE', val: '—' },
      ],
    })),
  }));

// Fallback: converts workout LOGS when no plans exist
const buildSessionsFromLogs = (logs) =>
  logs.slice(0, 3).map((log) => ({
    id: log._id,
    day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'long' }),
    tag: log.overallNotes || 'Session',
    workouts: (log.exercises || []).map((ex, idx) => ({
      uid: `${log._id}-${idx}`,
      _id: log._id,
      name: ex.exerciseName,
      technique: ex.notes || '',
      stats: [
        { label: 'Sets', val: String(ex.sets || '—') },
        { label: 'Reps', val: String(ex.reps || '—') },
        { label: 'Weight', val: ex.weight ? `${ex.weight}kg` : '—' },
        { label: 'RPE', val: String(ex.rpe || '—') },
      ],
    })),
  }));

const parseStatVal = (stats, label) => {
  const found = stats?.find((s) => s.label === label);
  const num = parseFloat(found?.val);
  return isNaN(num) ? undefined : num;
};

// ── Main Component ────────────────────────────────────────────────────────────

const Workouts = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  // ── store ──
  const workoutPlans = useWorkoutsStore((state) => state.workoutPlans);
  const workoutLogs = useWorkoutsStore((state) => state.workoutLogs);
  const isLoadingPlans = useWorkoutsStore((state) => state.isLoadingPlans);
  const fetchWorkoutPlans = useWorkoutsStore((state) => state.fetchWorkoutPlans);
  const fetchWorkoutLogs = useWorkoutsStore((state) => state.fetchWorkoutLogs);
  const createWorkoutPlan = useWorkoutsStore((state) => state.createWorkoutPlan);
  const updateWorkoutPlan = useWorkoutsStore((state) => state.updateWorkoutPlan);
  const deleteWorkoutLog = useWorkoutsStore((state) => state.deleteWorkoutLog);
  const updateWorkoutLog = useWorkoutsStore((state) => state.updateWorkoutLog);

  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const activeClient = selectedClient || clients?.[0];

  // fetch active clients on mount (for Send To menu)
  useEffect(() => {
    if (clients.length === 0) fetchClients({ status: 'active', limit: 100 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // fetch plans + logs when client changes; reset edit state
  useEffect(() => {
    const uid = activeClient?._id || '';
    fetchWorkoutPlans({ userId: uid });
    fetchWorkoutLogs({ userId: uid });
    setSynced(false);
    setIsDirty(false);
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── sessions derived from real data: plans first, logs as fallback ──
  const baseSessions = useMemo(() => {
    if (workoutPlans.length > 0) return buildSessionsFromPlans(workoutPlans);
    if (workoutLogs.length > 0) return buildSessionsFromLogs(workoutLogs);
    return [];
  }, [workoutPlans, workoutLogs]);

  const [sessions, setSessions] = useState([]);
  const [synced, setSynced] = useState(false);

  if (!synced && baseSessions.length > 0) {
    setSynced(true);
    setSessions(baseSessions);
  }

  // ── send-to menu state ──
  const [sendMenuAnchor, setSendMenuAnchor] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // ── library ──
  const [activeFilter, setActiveFilter] = useState('all');
  const [libraryExercises, setLibraryExercises] = useState(INITIAL_EXERCISES);
  const [activeDragItem, setActiveDragItem] = useState(null);

  // ── modals ──
  const [addExOpen, setAddExOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  // ── filtered exercises ──
  const filteredExercises = useMemo(
    () => activeFilter === 'all' ? libraryExercises : libraryExercises.filter((ex) => ex.category === activeFilter),
    [activeFilter, libraryExercises]
  );

  // ── dnd sensors ──
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  // ── handlers ──
  const handleAddToLibrary = useCallback((ex) => setLibraryExercises((prev) => [...prev, ex]), []);

  const handleDragStart = useCallback((event) => setActiveDragItem(event.active.data.current), []);

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    setActiveDragItem(null);
    if (!over) return;

    const activeData = active.data.current;
    const overId = String(over.id);

    if (activeData?.type === 'library-exercise' && overId.startsWith('drop-')) {
      const sessionId = overId.replace('drop-', '');
      const exercise = activeData.exercise;
      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== sessionId) return session;
          return {
            ...session,
            workouts: [...session.workouts, {
              uid: `${exercise.id}-${Date.now()}`,
              name: exercise.name, technique: '',
              stats: [
                { label: 'Sets', val: '—' }, { label: 'Reps', val: '—' },
                { label: 'Weight', val: '—' }, { label: 'RPE', val: '—' },
              ],
            }],
          };
        })
      );
      setIsDirty(true);
      return;
    }

    if (activeData?.type === 'planner-exercise') {
      const sessionId = activeData.sessionId;
      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== sessionId) return session;
          const ids = session.workouts.map((w) => w.uid);
          const oldIndex = ids.indexOf(String(active.id));
          const newIndex = ids.indexOf(String(over.id));
          if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return session;
          return { ...session, workouts: arrayMove(session.workouts, oldIndex, newIndex) };
        })
      );
      setIsDirty(true);
    }
  }, []);

  const handleDayChange = useCallback((sessionId, newDay) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, day: newDay } : s)));
    setIsDirty(true);
  }, []);

  const handleDeleteWorkout = useCallback((workout, sessionId) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id !== sessionId
          ? session
          : { ...session, workouts: session.workouts.filter((w) => w.uid !== workout.uid) }
      )
    );
    setIsDirty(true);
    if (workout._id && workout._id !== workout.uid) deleteWorkoutLog(workout._id);
  }, [deleteWorkoutLog]);

  const handleOpenEdit = useCallback((workout, sessionId) => setEditTarget({ workout, sessionId }), []);

  const handleSaveEdit = useCallback((updatedWorkout) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== editTarget?.sessionId) return session;
        return { ...session, workouts: session.workouts.map((w) => w.uid === updatedWorkout.uid ? updatedWorkout : w) };
      })
    );
    setIsDirty(true);
    const logId = updatedWorkout._id;
    if (logId) {
      const sessionWorkouts = sessions.find((s) => s.id === editTarget?.sessionId)?.workouts || [];
      const exercises = sessionWorkouts
        .map((w) => w.uid === updatedWorkout.uid ? updatedWorkout : w)
        .filter((w) => w._id === logId)
        .map((w) => ({
          exerciseName: w.name,
          notes: w.technique || '',
          sets: parseStatVal(w.stats, 'Sets'),
          reps: parseStatVal(w.stats, 'Reps'),
          weight: parseStatVal(w.stats, 'Weight'),
        }));
      updateWorkoutLog(logId, { exercises }).catch((err) => console.error('Failed to sync workout edit:', err.message));
    }
  }, [editTarget, sessions, updateWorkoutLog]);

  const handleAddDay = useCallback(() => {
    const usedDays = sessions.map((s) => s.day);
    const nextDay = DAYS_OF_WEEK.find((d) => !usedDays.includes(d));
    if (!nextDay) return;
    setSessions((prev) => [...prev, { id: `day-${Date.now()}`, day: nextDay, tag: 'New Session', workouts: [] }]);
    setIsDirty(true);
  }, [sessions]);

  const handleDeleteSession = useCallback((sessionId) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    setIsDirty(true);
  }, []);

  // ── generate printable HTML and open print dialog ──
  const printPlanAsPdf = useCallback((planSessions, clientName) => {
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const sessionsHtml = planSessions.map((session) => {
      const exercisesHtml = session.workouts.length === 0
        ? '<p class="empty">No exercises assigned to this day.</p>'
        : session.workouts.map((w) => `
            <div class="exercise">
              <p class="exercise-name">${w.name}</p>
              ${w.technique ? `<p class="exercise-technique">${w.technique}</p>` : ''}
              <div class="stats">
                ${(w.stats || []).map((s) => `<div class="stat"><span class="stat-label">${s.label}</span><span class="stat-val">${s.val}</span></div>`).join('')}
              </div>
            </div>`).join('');

      return `
        <div class="day">
          <div class="day-header">
            <span class="day-name">${session.day}</span>
            <span class="day-tag">${session.tag}</span>
          </div>
          ${exercisesHtml}
        </div>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Workout Plan — ${clientName}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; padding: 32px; color: #111; font-size: 14px; }
  h1 { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; margin-bottom: 4px; }
  .meta { color: #555; font-size: 12px; margin-bottom: 36px; }
  .day { margin-bottom: 28px; page-break-inside: avoid; }
  .day-header { display: flex; align-items: center; gap: 12px; padding-bottom: 8px; border-bottom: 2px solid #111; margin-bottom: 14px; }
  .day-name { font-size: 17px; font-weight: 900; text-transform: uppercase; letter-spacing: 2px; }
  .day-tag { font-size: 10px; font-weight: 700; background: #f0f0f0; padding: 2px 8px; border-radius: 4px; letter-spacing: 1px; text-transform: uppercase; }
  .exercise { margin-bottom: 10px; padding: 12px 14px; border: 1px solid #ddd; border-radius: 6px; }
  .exercise-name { font-size: 13px; font-weight: 800; margin-bottom: 3px; }
  .exercise-technique { font-size: 11px; color: #666; margin-bottom: 10px; }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .stat { text-align: center; background: #f8f8f8; padding: 6px 4px; border-radius: 4px; }
  .stat-label { font-size: 9px; font-weight: 800; color: #888; display: block; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 2px; }
  .stat-val { font-size: 14px; font-weight: 900; display: block; }
  .empty { color: #aaa; font-style: italic; font-size: 12px; padding: 12px 0; }
  @media print {
    @page { margin: 1.5cm 2cm; }
    body { padding: 0; }
    .day { page-break-inside: avoid; }
  }
</style>
</head>
<body>
  <h1>Workout Plan</h1>
  <p class="meta">Client: <strong>${clientName}</strong> &nbsp;·&nbsp; Generated: ${date}</p>
  ${sessionsHtml}
</body>
</html>`;

    const win = window.open('', '_blank', 'width=860,height=700');
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  }, []);

  // ── send plan to a specific client ──
  const handleSendToClient = useCallback(async (targetClient) => {
    setSendMenuAnchor(null);
    if (sessions.length === 0) {
      toast.error('No sessions to send');
      return;
    }

    setIsSending(true);
    try {
      const exercises = sessions.flatMap((session) =>
        session.workouts.map((w) => ({
          exerciseName: w.name,
          sets: parseStatVal(w.stats, 'Sets') || undefined,
          reps: parseStatVal(w.stats, 'Reps') || undefined,
          targetWeight: parseStatVal(w.stats, 'Weight') || undefined,
          notes: w.technique || undefined,
        }))
      );

      const clientName = targetClient?.profile?.fullName || targetClient?.username || 'Client';
      const body = {
        customerId: targetClient._id,
        title: `${clientName} — Workout Plan`,
        exercises,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
      };

      // Update existing plan for this client or create a new one
      const existingPlan = workoutPlans.find((p) => p.customerId === targetClient._id || p.customerId?._id === targetClient._id);
      if (existingPlan) {
        await updateWorkoutPlan(existingPlan._id, body);
      } else {
        await createWorkoutPlan(body);
      }

      toast.success(`Plan sent to ${clientName} successfully`);
      setIsDirty(false);
    } catch (err) {
      toast.error(err.message || 'Failed to send plan');
    } finally {
      setIsSending(false);
    }
  }, [sessions, workoutPlans, createWorkoutPlan, updateWorkoutPlan, printPlanAsPdf]);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <Box>
        {/* ── Header ── */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
              Coach Dashboard
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
              {t('coach.workouts.periodization')}
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5, fontFamily: FONT, letterSpacing: 0.5 }}>
              {t('coach.workouts.macro_cycle')}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              disabled={sessions.length === 0}
              onClick={() => {
                const clientName = activeClient?.profile?.fullName || activeClient?.username || 'Client';
                printPlanAsPdf(sessions, clientName);
              }}
              sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary', '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
            >
              {t('coach.workouts.save_template')}
            </Button>

            {/* ── Send To button + client dropdown ── */}
            <Button
              variant="contained"
              onClick={(e) => setSendMenuAnchor(e.currentTarget)}
              disabled={isSending || sessions.length === 0}
              startIcon={isSending ? <CircularProgress size={14} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <SendIcon />}
              endIcon={<ArrowDropDown />}
              sx={{ bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)', '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' }, '&.Mui-disabled': { opacity: 0.6 } }}
            >
              {isSending ? 'SENDING…' : 'SEND TO'}
            </Button>

            <Menu
              anchorEl={sendMenuAnchor}
              open={Boolean(sendMenuAnchor)}
              onClose={() => setSendMenuAnchor(null)}
              PaperProps={{
                sx: {
                  ...getGlowStripe(isDark),
                  mt: 1, minWidth: 240,
                  bgcolor: 'background.paper',
                  border: '1px solid', borderColor: 'divider',
                  borderRadius: 2, backgroundImage: 'none',
                  boxShadow: `0 8px 32px ${getLimeAlpha(isDark, 0.12)}`,
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              {clients.length === 0 ? (
                <MenuItem disabled sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.disabled' }}>No active clients</MenuItem>
              ) : (
                clients.map((client) => {
                  const name = client.profile?.fullName || client.username || 'Unknown';
                  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
                  const hasPlan = workoutPlans.some((p) => p.customerId === client._id || p.customerId?._id === client._id);
                  const upToDate = hasPlan && !isDirty;
                  return (
                    <MenuItem
                      key={client._id}
                      onClick={() => !upToDate && handleSendToClient(client)}
                      disabled={upToDate}
                      sx={{ gap: 1.5, py: 1.2, px: 2, '&:hover': { bgcolor: upToDate ? 'transparent' : getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 1 } }}
                    >
                      <Avatar
                        src={client.profile?.avatar}
                        sx={{ width: 32, height: 32, fontSize: '0.72rem', fontWeight: 900, fontFamily: FONT, bgcolor: getLimeAlpha(isDark, 0.15), color: upToDate ? 'text.disabled' : accent, border: `1px solid ${getLimeAlpha(isDark, 0.2)}` }}
                      >
                        {initials}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.82rem', lineHeight: 1.2, color: upToDate ? 'text.disabled' : 'text.primary' }}>
                          {name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.62rem' }}>
                          {client.email || client.profile?.email || ''}
                        </Typography>
                      </Box>
                      {upToDate && (
                        <Chip
                          icon={<CheckIcon sx={{ fontSize: '12px !important' }} />}
                          label="Up to date"
                          size="small"
                          sx={{ height: 18, fontSize: '0.55rem', fontWeight: 800, fontFamily: FONT, bgcolor: getLimeAlpha(isDark, 0.08), color: 'text.disabled', letterSpacing: 0.5, '& .MuiChip-icon': { color: 'text.disabled' } }}
                        />
                      )}
                    </MenuItem>
                  );
                })
              )}
            </Menu>
          </Box>
        </Box>

        {/* ── Main Grid ── */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '280px 1fr' }, gap: 0, border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
          <ExerciseLibrary
            exercises={filteredExercises}
            activeFilter={activeFilter}
            categories={EXERCISE_CATEGORIES}
            onFilterChange={setActiveFilter}
            onOpenAdd={() => setAddExOpen(true)}
            isDark={isDark}
            accent={accent}
            isRTL={isRTL}
          />
          <WorkoutPlanner
            sessions={sessions}
            isLoading={isLoadingPlans}
            isDark={isDark}
            t={t}
            isRTL={isRTL}
            onDayChange={handleDayChange}
            onDeleteSession={handleDeleteSession}
            onDeleteWorkout={handleDeleteWorkout}
            onOpenEdit={handleOpenEdit}
            onAddDay={handleAddDay}
          />
        </Box>
      </Box>

      {/* ── Drag Overlay ── */}
      <DragOverlay>
        {activeDragItem?.type === 'library-exercise' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2, border: '1px solid', borderColor: accent, bgcolor: 'background.paper', boxShadow: `0 8px 24px ${getLimeAlpha(isDark, 0.2)}`, cursor: 'grabbing' }}>
            <Box component="img" src={activeDragItem.exercise.img} sx={{ width: 44, height: 44, borderRadius: 1.5, objectFit: 'cover' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.78rem' }}>
              {activeDragItem.exercise.name}
            </Typography>
          </Box>
        )}
      </DragOverlay>

      <AddExerciseModal open={addExOpen} onClose={() => setAddExOpen(false)} onAdd={handleAddToLibrary} isDark={isDark} />
      <EditExerciseModal open={Boolean(editTarget)} workout={editTarget?.workout || null} onClose={() => setEditTarget(null)} onSave={handleSaveEdit} isDark={isDark} />
    </DndContext>
  );
};

export default Workouts;
