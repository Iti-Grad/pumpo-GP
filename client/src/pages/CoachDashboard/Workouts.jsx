import { useState, useCallback, useMemo, useEffect } from 'react';
import { Box, Typography, Button, CircularProgress, Menu, MenuItem, Avatar, useTheme, Chip } from '@mui/material';
import { Save as SaveIcon, Print as PrintIcon, ArrowDropDown, CheckCircle as CheckIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors, pointerWithin, rectIntersection,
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

// Prefer pointer-within (good for large drop zones), fall back to rect intersection
const dndCollision = (args) => {
  const within = pointerWithin(args);
  return within.length > 0 ? within : rectIntersection(args);
};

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

// Converts workout PLANS from the store into planner session shape,
// grouping exercises by their stored `day` field so days survive save/reload.
const buildSessionsFromPlans = (plans) => {
  const byDay = {};

  plans.forEach((plan) => {
    (plan.exercises || []).forEach((ex, idx) => {
      const day = ex.day || 'Monday';
      if (!byDay[day]) byDay[day] = { planId: plan._id, title: plan.title, exercises: [] };
      byDay[day].exercises.push({ ex, idx });
    });
  });

  return Object.entries(byDay)
    .sort(([a], [b]) => {
      const order = DAYS_OF_WEEK.indexOf(a) === -1 ? 99 : DAYS_OF_WEEK.indexOf(a);
      const orderB = DAYS_OF_WEEK.indexOf(b) === -1 ? 99 : DAYS_OF_WEEK.indexOf(b);
      return order - orderB;
    })
    .map(([day, { planId, title, exercises }]) => ({
      id: `${planId}-${day}`,
      day,
      tag: title || 'Assigned Plan',
      workouts: exercises.map(({ ex, idx }) => ({
        uid: `${planId}-${idx}`,
        _id: planId,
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
};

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

// Returns the raw string value for fields that support non-numeric input (e.g. "8-12", "AMRAP")
const parseStatStr = (stats, label) => {
  const found = stats?.find((s) => s.label === label);
  return found?.val && found.val !== '—' ? String(found.val) : undefined;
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

  const [pickedClientId, setPickedClientId] = useState(null);
  const [clientAnchor, setClientAnchor] = useState(null);
  const activeClient = clients.find((c) => c._id === pickedClientId) || selectedClient || clients?.[0];

  // fetch clients on mount; initialize picker once list is available
  useEffect(() => {
    if (clients.length === 0) fetchClients({ status: 'active', limit: 100 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (pickedClientId == null && clients.length > 0) {
      setPickedClientId(selectedClient?._id || clients[0]?._id);
    }
  }, [clients.length]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // ── save state ──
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

    if (activeData?.type === 'library-exercise') {
      // Resolve target session: dropped on the zone itself OR on an existing exercise inside it
      let targetSessionId = null;
      if (overId.startsWith('drop-')) {
        targetSessionId = overId.replace('drop-', '');
      } else if (over?.data?.current?.type === 'planner-exercise') {
        targetSessionId = over.data.current.sessionId;
      }

      if (targetSessionId) {
        const exercise = activeData.exercise;
        setSessions((prev) =>
          prev.map((session) => {
            if (session.id !== targetSessionId) return session;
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
      }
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
      updateWorkoutLog(logId, { exercises }).catch((err) => toast.error(err.message || 'Failed to sync exercise edit to server'));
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
    if (sessions.length === 0) {
      toast.error('No sessions to send');
      return;
    }

    setIsSending(true);
    try {
      const exercises = sessions.flatMap((session) =>
        session.workouts.map((w) => ({
          exerciseName: w.name,
          day: session.day,
          sets: parseStatVal(w.stats, 'Sets') || undefined,
          reps: parseStatStr(w.stats, 'Reps'),
          targetWeight: parseStatVal(w.stats, 'Weight') || undefined,
          notes: w.technique || undefined,
        }))
      );

      const clientName = targetClient?.profile?.fullName || targetClient?.username || 'Client';

      // BL-02: Refresh the plan list scoped to the target client before deciding create vs update.
      // This prevents stale store state from causing a wrong create/update decision when the
      // coach switches between clients without a full page reload.
      await fetchWorkoutPlans({ userId: targetClient._id });

      // IM-02: Separate create and update payloads.
      // customerId is required for plan creation but must NOT be sent on a PATCH request
      // (the backend $set would silently overwrite the plan's ownership field).
      const sharedPayload = {
        title: `${clientName} — Workout Plan`,
        exercises,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
      };

      // Re-read workoutPlans from store after the refresh above
      const currentPlans = useWorkoutsStore.getState().workoutPlans;
      const existingPlan = currentPlans.find(
        (p) => p.customerId === targetClient._id || p.customerId?._id === targetClient._id
      );

      if (existingPlan) {
        // Update: do NOT include customerId to avoid corrupting plan ownership
        await updateWorkoutPlan(existingPlan._id, sharedPayload);
      } else {
        // Create: include customerId as it is required for the new document
        await createWorkoutPlan({ customerId: targetClient._id, ...sharedPayload });
      }

      toast.success(`Plan sent to ${clientName} successfully`);
      setIsDirty(false);
    } catch (err) {
      toast.error(err.message || 'Failed to send plan');
    } finally {
      setIsSending(false);
    }
  }, [sessions, fetchWorkoutPlans, createWorkoutPlan, updateWorkoutPlan]);

  return (
    <DndContext sensors={sensors} collisionDetection={dndCollision} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <Box>
        {/* ── Header ── */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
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

          {/* ── Client Picker ── */}
          <Box>
            <Button
              onClick={(e) => setClientAnchor(e.currentTarget)}
              startIcon={
                <Avatar
                  src={activeClient?.profile?.avatar}
                  sx={{ width: 28, height: 28, fontSize: '0.68rem', fontWeight: 900, fontFamily: FONT, bgcolor: getLimeAlpha(isDark, 0.15), color: accent }}
                >
                  {(activeClient?.profile?.fullName || activeClient?.username || '?').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                </Avatar>
              }
              endIcon={<ArrowDropDown sx={{ fontSize: '1rem' }} />}
              sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.8rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.primary', bgcolor: getLimeAlpha(isDark, 0.04), '&:hover': { borderColor: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.08) }, px: 1.5, gap: 1, textTransform: 'none' }}
            >
              {activeClient?.profile?.fullName || activeClient?.username || 'Select Client'}
            </Button>
            <Menu
              anchorEl={clientAnchor}
              open={Boolean(clientAnchor)}
              onClose={() => setClientAnchor(null)}
              PaperProps={{ sx: { ...getGlowStripe(isDark), mt: 1, minWidth: 240, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, backgroundImage: 'none', boxShadow: `0 8px 32px ${getLimeAlpha(isDark, 0.12)}` } }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              {clients.length === 0 ? (
                <MenuItem disabled sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.disabled' }}>No active clients</MenuItem>
              ) : (
                clients.map((client) => {
                  const name = client.profile?.fullName || client.username || 'Unknown';
                  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
                  const isSelected = client._id === activeClient?._id;
                  return (
                    <MenuItem
                      key={client._id}
                      onClick={() => { setPickedClientId(client._id); setClientAnchor(null); }}
                      selected={isSelected}
                      sx={{ gap: 1.5, py: 1.2, px: 2, '&.Mui-selected': { bgcolor: getLimeAlpha(isDark, 0.1) }, '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) } }}
                    >
                      <Avatar src={client.profile?.avatar} sx={{ width: 32, height: 32, fontSize: '0.72rem', fontWeight: 900, fontFamily: FONT, bgcolor: getLimeAlpha(isDark, 0.15), color: isSelected ? accent : 'text.secondary' }}>
                        {initials}
                      </Avatar>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.83rem', fontFamily: FONT, color: isSelected ? accent : 'text.primary' }}>{name}</Typography>
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>{client.email}</Typography>
                      </Box>
                      {isSelected && <CheckIcon sx={{ ml: 'auto', fontSize: '1rem', color: accent }} />}
                    </MenuItem>
                  );
                })
              )}
            </Menu>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              disabled={sessions.length === 0}
              onClick={() => {
                const clientName = activeClient?.profile?.fullName || activeClient?.username || 'Client';
                printPlanAsPdf(sessions, clientName);
              }}
              sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary', '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
            >
              PRINT PDF
            </Button>

            <Button
              variant="contained"
              onClick={() => handleSendToClient(activeClient)}
              disabled={isSending || sessions.length === 0 || !activeClient}
              startIcon={isSending ? <CircularProgress size={14} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <SaveIcon />}
              sx={{ bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)', '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' }, '&.Mui-disabled': { opacity: 0.6 } }}
            >
              {isSending ? 'SAVING…' : 'SAVE PLAN'}
            </Button>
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
