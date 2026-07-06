import { useState } from 'react';
import {
  Box, Typography, Paper, FormControl, Select, MenuItem,
  Chip, IconButton, Tooltip, Skeleton, Dialog, DialogTitle,
  DialogContent, DialogActions, Button,
} from '@mui/material';
import {
  Delete as DeleteIcon, Edit as EditIcon,
  FitnessCenter, DragIndicator as DragIcon, Add as AddIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// ── Confirm Delete Dialog ─────────────────────────────────────────────────────
const ConfirmDeleteModal = ({ open, title, message, onConfirm, onCancel, isDark }) => (
  <Dialog
    open={open}
    onClose={onCancel}
    maxWidth="xs"
    fullWidth
    PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3, backgroundImage: 'none' } }}
  >
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
      <WarningIcon sx={{ color: 'error.main', fontSize: 20 }} />
      <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.95rem', letterSpacing: 0.5 }}>{title}</Typography>
    </DialogTitle>
    <DialogContent>
      <Typography variant="body2" sx={{ color: 'text.secondary', fontFamily: FONT, fontSize: '0.85rem' }}>{message}</Typography>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
      <Button onClick={onCancel} sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1, color: 'text.secondary' }}>CANCEL</Button>
      <Button
        onClick={onConfirm}
        variant="contained"
        color="error"
        sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5, borderRadius: 1.5, px: 3 }}
      >
        DELETE
      </Button>
    </DialogActions>
  </Dialog>
);

// ── DayDropZone — must live inside DndContext (provided by parent page) ────────
const DayDropZone = ({ sessionId, hasWorkouts, isDark, children }) => {
  const { isOver, setNodeRef } = useDroppable({ id: `drop-${sessionId}` });
  const accent = getAccentColor(isDark);
  return (
    <Box
      ref={setNodeRef}
      sx={{
        flex: 1, minHeight: hasWorkouts ? 'auto' : 120,
        borderRadius: 2, border: '2px dashed',
        borderColor: isOver ? accent : 'divider',
        bgcolor: isOver ? getLimeAlpha(isDark, 0.04) : 'transparent',
        transition: 'all 0.2s', display: 'flex', flexDirection: 'column',
      }}
    >
      {children}
    </Box>
  );
};

// ── SortableWorkoutItem ───────────────────────────────────────────────────────
const SortableWorkoutItem = ({ workout, sessionId, onRequestDelete, onEdit, isDark, t }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: workout.uid,
    data: { type: 'planner-exercise', sessionId },
  });
  const accent = getAccentColor(isDark);

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      sx={{ ...getGlowStripe(isDark), p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default', transition: 'border-color 0.2s', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) } }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1, minWidth: 0 }}>
          <Box {...attributes} {...listeners} sx={{ cursor: 'grab', color: 'text.disabled', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <DragIcon sx={{ fontSize: 14 }} />
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {workout.name}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 0.3, flexShrink: 0 }}>
          <Tooltip title="Edit exercise">
            <IconButton size="small" sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: accent } }} onClick={() => onEdit(workout, sessionId)}>
              <EditIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove exercise">
            <IconButton size="small" sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: 'error.main' } }} onClick={() => onRequestDelete({ type: 'workout', workout, sessionId })}>
              <DeleteIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {workout.technique && (
        <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 1.5, fontFamily: FONT, fontSize: '0.62rem', letterSpacing: 0.5 }}>
          {t('coach.workouts.technique')}: {workout.technique}
        </Typography>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 1 }}>
        {(workout.stats || []).map((stat, k) => (
          <Box key={k} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
            <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, display: 'block', color: 'text.disabled', letterSpacing: 1, fontFamily: FONT }}>{stat.label.toUpperCase()}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 900, fontFamily: FONT }}>{stat.val || '—'}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// ── DayCard ───────────────────────────────────────────────────────────────────
const DayCard = ({ session, isDark, t, onDayChange, onRequestDelete, onOpenEdit }) => {
  const accent = getAccentColor(isDark);
  return (
    <Paper sx={{
      ...getGlowStripe(isDark), p: 2.5, borderRadius: 3,
      bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
      boxShadow: 'none', minHeight: 420, display: 'flex', flexDirection: 'column', gap: 2,
      transition: 'border-color 0.3s', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <FormControl size="small" variant="standard">
          <Select
            value={session.day}
            onChange={(e) => onDayChange(session.id, e.target.value)}
            disableUnderline
            sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '1rem', letterSpacing: 0.5, '& .MuiSelect-select': { p: 0 }, '& .MuiSvgIcon-root': { color: 'text.disabled' } }}
          >
            {DAYS_OF_WEEK.map((day) => (
              <MenuItem key={day} value={day} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem' }}>{day.toUpperCase()}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Remove day">
            <IconButton size="small" sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: 'error.main' } }} onClick={() => onRequestDelete({ type: 'session', sessionId: session.id, day: session.day })}>
              <DeleteIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <DayDropZone sessionId={session.id} hasWorkouts={session.workouts.length > 0} isDark={isDark}>
        {session.workouts.length > 0 ? (
          <SortableContext items={session.workouts.map((w) => w.uid)} strategy={verticalListSortingStrategy}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 1.5 }}>
              {session.workouts.map((w) => (
                <SortableWorkoutItem key={w.uid} workout={w} sessionId={session.id} isDark={isDark} t={t} onRequestDelete={onRequestDelete} onEdit={onOpenEdit} />
              ))}
              <Typography variant="caption" sx={{ textAlign: 'center', color: 'text.disabled', fontFamily: FONT, fontSize: '0.6rem', letterSpacing: 1, py: 1, opacity: 0.5 }}>
                {t('coach.workouts.drop_exercise')}
              </Typography>
            </Box>
          </SortableContext>
        ) : (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 2, py: 4 }}>
            <FitnessCenter sx={{ fontSize: 36, opacity: 0.08 }} />
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.65rem' }}>
              {t('coach.workouts.no_exercises')}
            </Typography>
          </Box>
        )}
      </DayDropZone>
    </Paper>
  );
};

/**
 * Props:
 *  sessions          — array of session objects
 *  isLoading         — bool
 *  isDark            — bool
 *  t                 — i18n function
 *  onDayChange       — (sessionId, newDay) => void
 *  onDeleteSession   — (sessionId) => void
 *  onDeleteWorkout   — (workout, sessionId) => void
 *  onOpenEdit        — (workout, sessionId) => void
 *  onAddDay          — () => void
 */
const WorkoutPlanner = ({ sessions, isLoading, isDark, t, isRTL, onDayChange, onDeleteSession, onDeleteWorkout, onOpenEdit, onAddDay }) => {
  const accent = getAccentColor(isDark);

  // ── pending delete state — intercepted here before calling parent handlers ──
  const [pending, setPending] = useState(null);

  const handleRequestDelete = (info) => setPending(info);

  const handleConfirmDelete = () => {
    if (!pending) return;
    if (pending.type === 'workout') {
      onDeleteWorkout(pending.workout, pending.sessionId);
    } else {
      onDeleteSession(pending.sessionId);
    }
    setPending(null);
  };

  const confirmTitle = pending?.type === 'workout' ? 'Remove Exercise' : 'Delete Day';
  const confirmMessage = pending?.type === 'workout'
    ? `Remove "${pending?.workout?.name}" from ${sessions.find((s) => s.id === pending?.sessionId)?.day || 'this day'}? This cannot be undone.`
    : `Delete "${pending?.day}" and all ${sessions.find((s) => s.id === pending?.sessionId)?.workouts?.length ?? 0} exercise(s) in it? This cannot be undone.`;

  return (
    <>
      <Box sx={{ p: 3, bgcolor: 'background.default' }}>
        {isLoading ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' }, gap: 2.5 }}>
            {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={460} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' }, gap: 2.5 }}>
            {sessions.map((session) => (
              <DayCard
                key={session.id}
                session={session}
                isDark={isDark}
                t={t}
                onDayChange={onDayChange}
                onRequestDelete={handleRequestDelete}
                onOpenEdit={onOpenEdit}
              />
            ))}
            {sessions.length < 7 && (
              <Paper
                onClick={onAddDay}
                sx={{
                  p: 2.5, borderRadius: 3, bgcolor: 'background.paper',
                  border: '2px dashed', borderColor: 'divider', boxShadow: 'none', minHeight: 200,
                  display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 2,
                  cursor: 'pointer', transition: 'all 0.2s',
                  '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.02) },
                }}
              >
                <AddIcon sx={{ fontSize: 32, color: 'text.disabled', opacity: 0.4 }} />
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem' }}>ADD DAY</Typography>
              </Paper>
            )}
          </Box>
        )}
      </Box>

      <ConfirmDeleteModal
        open={Boolean(pending)}
        title={confirmTitle}
        message={confirmMessage}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPending(null)}
        isDark={isDark}
      />
    </>
  );
};

export default WorkoutPlanner;
