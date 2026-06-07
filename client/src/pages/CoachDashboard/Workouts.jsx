import { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  useTheme,
  Paper,
  Skeleton,
  MenuItem,
  Select,
  FormControl,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Save as SaveIcon,
  CheckCircle as PublishIcon,
  FitnessCenter,
  Edit as EditIcon,
  Add as AddIcon,
  DragIndicator as DragIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';
import useClientsStore from '../../store/coach/clients/clientsStore';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

const EXERCISE_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'strength', label: 'Strength' },
  { key: 'hypertrophy', label: 'Hypertrophy' },
  { key: 'mobility', label: 'Mobility' },
  { key: 'flexibility', label: 'Flexibility' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'endurance', label: 'Endurance' },
];

// Static exercise library — hardcoded until backend endpoint is ready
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

// Fallback sessions when no backend data exists
const FALLBACK_SESSIONS = [
  {
    id: 'day-mon',
    day: 'Monday',
    tag: 'Primary Session',
    workouts: [
      {
        uid: 'w-1', name: 'Back Squat', technique: 'Tempo 3-1-0-1',
        stats: [
          { label: 'Sets', val: '4' },
          { label: 'Reps', val: '6-8' },
          { label: 'Intensity (%)', val: '75%' },
          { label: 'Rest (Min)', val: '3' },
        ],
      },
      {
        uid: 'w-2', name: 'Bulgarian Split Squat', technique: 'Unilateral Accessory',
        stats: [
          { label: 'Sets', val: '3' },
          { label: 'Reps', val: '10/ea' },
          { label: 'RPE', val: '8' },
          { label: 'Rest (Sec)', val: '90' },
        ],
      },
    ],
  },
  { id: 'day-tue', day: 'Tuesday', tag: 'Active Recovery', workouts: [] },
  { id: 'day-wed', day: 'Wednesday', tag: 'Push Volume', workouts: [] },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

const SectionLabel = ({ children, sx = {} }) => (
  <Typography
    variant="caption"
    sx={{
      fontWeight: 800,
      color: 'text.disabled',
      letterSpacing: 2.5,
      fontSize: '0.62rem',
      fontFamily: FONT,
      textTransform: 'uppercase',
      display: 'block',
      mb: 1.5,
      ...sx,
    }}
  >
    {children}
  </Typography>
);

// Converts workout logs from the store into session objects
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

// ── Draggable exercise card (Library) ────────────────────────────────────────

const DraggableExercise = ({ exercise, isDark }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: `library-${exercise.id}`,
    data: { type: 'library-exercise', exercise },
  });

  return (
    <Box
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        opacity: isDragging ? 0.4 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      {...attributes}
      {...listeners}
      sx={{
        ...getGlowStripe(isDark),
        display: 'flex', alignItems: 'center', gap: 1.5,
        p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider',
        transition: 'all 0.2s',
        '&:hover': {
          borderColor: getLimeAlpha(isDark, 0.3),
          bgcolor: getLimeAlpha(isDark, 0.03),
          boxShadow: `0 0 16px ${getLimeAlpha(isDark, 0.06)}`,
        },
      }}
    >
      <DragIcon sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0 }} />
      <Box
        component="img"
        src={exercise.img}
        sx={{ width: 44, height: 44, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }}
      />
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.78rem', lineHeight: 1.2 }}>
          {exercise.name}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>
          {exercise.target}
        </Typography>
      </Box>
    </Box>
  );
};

// ── Sortable exercise card (Planner) ─────────────────────────────────────────

const SortableWorkoutItem = ({ workout, sessionId, onDelete, onEdit, isDark, t }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: workout.uid,
    data: { type: 'planner-exercise', sessionId },
  });

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      sx={{
        ...getGlowStripe(isDark),
        p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
        bgcolor: 'background.default', transition: 'border-color 0.2s',
        '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
      }}
    >
      {/* Exercise header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1, minWidth: 0 }}>
          <Box
            {...attributes}
            {...listeners}
            sx={{ cursor: 'grab', color: 'text.disabled', display: 'flex', alignItems: 'center', flexShrink: 0 }}
          >
            <DragIcon sx={{ fontSize: 14 }} />
          </Box>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {workout.name}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 0.3, flexShrink: 0 }}>
          <Tooltip title="Edit exercise">
            <IconButton
              size="small"
              sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: getAccentColor(isDark) } }}
              onClick={() => onEdit(workout, sessionId)}
            >
              <EditIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove exercise">
            <IconButton
              size="small"
              sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: 'error.main' } }}
              onClick={() => onDelete(workout, sessionId)}
            >
              <DeleteIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Technique note */}
      {workout.technique && (
        <Typography
          variant="caption"
          sx={{ color: 'text.disabled', display: 'block', mb: 1.5, fontFamily: FONT, fontSize: '0.62rem', letterSpacing: 0.5 }}
        >
          {t('coach.workouts.technique')}: {workout.technique}
        </Typography>
      )}

      {/* Stats grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 1 }}>
        {(workout.stats || []).map((stat, k) => (
          <Box key={k} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
            <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, display: 'block', color: 'text.disabled', letterSpacing: 1, fontFamily: FONT }}>
              {stat.label.toUpperCase()}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 900, fontFamily: FONT }}>{stat.val}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// ── Drop zone per day card ────────────────────────────────────────────────────

const DayDropZone = ({ sessionId, hasWorkouts, isDark, children }) => {
  const { isOver, setNodeRef } = useDroppable({ id: `drop-${sessionId}` });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        flex: 1, minHeight: hasWorkouts ? 'auto' : 120,
        borderRadius: 2, border: '2px dashed',
        borderColor: isOver ? getAccentColor(isDark) : 'divider',
        bgcolor: isOver ? getLimeAlpha(isDark, 0.04) : 'transparent',
        transition: 'all 0.2s',
        display: 'flex', flexDirection: 'column',
      }}
    >
      {children}
    </Box>
  );
};

// ── Add Exercise Modal (Library) ──────────────────────────────────────────────

const AddExerciseModal = ({ open, onClose, onAdd, isDark }) => {
  const emptyForm = { name: '', target: '', category: 'strength', img: '' };
  const [form, setForm] = useState(emptyForm);

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    onAdd({
      id: `ex-custom-${Date.now()}`,
      name: form.name.trim(),
      target: form.target.trim() || 'General',
      category: form.category,
      img: form.img.trim() || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200',
    });
    setForm(emptyForm);
    onClose();
  };

  const handleClose = () => {
    setForm(emptyForm);
    onClose();
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: FONT, fontSize: '0.85rem', fontWeight: 700,
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
      '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
    },
    '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.8rem' },
    '& .MuiInputLabel-root.Mui-focused': { color: getAccentColor(isDark) },
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          ...getGlowStripe(isDark),
          bgcolor: 'background.paper',
          border: '1px solid', borderColor: 'divider',
          borderRadius: 3, backgroundImage: 'none',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '1rem', letterSpacing: 1 }}>
          ADD EXERCISE TO LIBRARY
        </Typography>
        <IconButton size="small" onClick={handleClose} sx={{ color: 'text.disabled' }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
        {/* Name */}
        <TextField
          label="Exercise Name"
          value={form.name}
          onChange={handleChange('name')}
          fullWidth
          size="small"
          sx={inputSx}
        />

        {/* Target muscle */}
        <TextField
          label="Target / Muscle Group"
          value={form.target}
          onChange={handleChange('target')}
          fullWidth
          size="small"
          placeholder="e.g. Lower Body / Compound"
          sx={inputSx}
        />

        {/* Category select */}
        <FormControl fullWidth size="small" sx={inputSx}>
          <Typography variant="caption" sx={{ fontFamily: FONT, fontSize: '0.72rem', color: 'text.disabled', mb: 0.5, letterSpacing: 1 }}>
            CATEGORY
          </Typography>
          <Select
            value={form.category}
            onChange={handleChange('category')}
            sx={{
              fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.3) },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: getAccentColor(isDark) },
            }}
          >
            {EXERCISE_CATEGORIES.filter((c) => c.key !== 'all').map((cat) => (
              <MenuItem key={cat.key} value={cat.key} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.82rem' }}>
                {cat.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Image URL (optional) */}
        <TextField
          label="Image URL (optional)"
          value={form.img}
          onChange={handleChange('img')}
          fullWidth
          size="small"
          placeholder="https://..."
          sx={inputSx}
        />

        {/* Preview */}
        {form.name && (
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            p: 1.5, borderRadius: 2, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2),
            bgcolor: getLimeAlpha(isDark, 0.03),
          }}>
            <Box
              component="img"
              src={form.img || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200'}
              sx={{ width: 40, height: 40, borderRadius: 1, objectFit: 'cover' }}
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200'; }}
            />
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.8rem' }}>
                {form.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT }}>
                {form.target || 'General'} · {form.category}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={handleClose}
          sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1, color: 'text.secondary' }}
        >
          CANCEL
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!form.name.trim()}
          sx={{
            bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
            fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5,
            borderRadius: 1.5, px: 3,
            '&:hover': { bgcolor: 'primary.main', boxShadow: `0 4px 16px ${getLimeAlpha(isDark, 0.3)}` },
            '&.Mui-disabled': { opacity: 0.4 },
          }}
        >
          ADD TO LIBRARY
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ── Edit Exercise Modal (Planner) ─────────────────────────────────────────────

const EditExerciseModal = ({ open, workout, onClose, onSave, isDark }) => {
  const [form, setForm] = useState(null);

  // Sync form when workout changes
  if (open && workout && (!form || form.uid !== workout.uid)) {
    setForm({ ...workout, stats: workout.stats.map((s) => ({ ...s })) });
  }
  if (!open && form) {
    setForm(null);
  }

  if (!form) return null;

  const handleField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  const handleStat = (idx, field) => (e) =>
    setForm((prev) => ({
      ...prev,
      stats: prev.stats.map((s, i) => (i === idx ? { ...s, [field]: e.target.value } : s)),
    }));

  const handleSubmit = () => {
    onSave(form);
    onClose();
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: FONT, fontSize: '0.82rem', fontWeight: 700,
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
      '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
    },
    '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.78rem' },
    '& .MuiInputLabel-root.Mui-focused': { color: getAccentColor(isDark) },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          ...getGlowStripe(isDark),
          bgcolor: 'background.paper',
          border: '1px solid', borderColor: 'divider',
          borderRadius: 3, backgroundImage: 'none',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '1rem', letterSpacing: 1 }}>
          EDIT EXERCISE
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.disabled' }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
        {/* Exercise name */}
        <TextField
          label="Exercise Name"
          value={form.name}
          onChange={handleField('name')}
          fullWidth
          size="small"
          sx={inputSx}
        />

        {/* Technique note */}
        <TextField
          label="Technique / Notes"
          value={form.technique}
          onChange={handleField('technique')}
          fullWidth
          size="small"
          placeholder="e.g. Tempo 3-1-0-1"
          sx={inputSx}
        />

        {/* Stats grid */}
        <Box>
          <Typography variant="caption" sx={{ fontFamily: FONT, fontSize: '0.7rem', color: 'text.disabled', letterSpacing: 1.5, display: 'block', mb: 1.5 }}>
            STATS
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
            {form.stats.map((stat, idx) => (
              <Box key={idx} sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                <TextField
                  label="Label"
                  value={stat.label}
                  onChange={handleStat(idx, 'label')}
                  size="small"
                  fullWidth
                  sx={inputSx}
                />
                <TextField
                  label="Value"
                  value={stat.val}
                  onChange={handleStat(idx, 'val')}
                  size="small"
                  fullWidth
                  sx={inputSx}
                />
              </Box>
            ))}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1, color: 'text.secondary' }}
        >
          CANCEL
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{
            bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
            fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5,
            borderRadius: 1.5, px: 3,
            '&:hover': { bgcolor: 'primary.main', boxShadow: `0 4px 16px ${getLimeAlpha(isDark, 0.3)}` },
          }}
        >
          SAVE CHANGES
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

const Workouts = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // ── store ──
  const workoutLogs = useWorkoutsStore((state) => state.workoutLogs);
  const isLoadingLogs = useWorkoutsStore((state) => state.isLoadingLogs);
  const fetchWorkoutLogs = useWorkoutsStore((state) => state.fetchWorkoutLogs);
  const deleteWorkoutLog = useWorkoutsStore((state) => state.deleteWorkoutLog);

  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);
  const activeClient = selectedClient || clients?.[0];

  // ── local state ──
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeDragItem, setActiveDragItem] = useState(null);
  const [libraryExercises, setLibraryExercises] = useState(INITIAL_EXERCISES);

  // Sessions are derived from store — no setState inside useEffect
  const baseSessions = useMemo(
    () => (workoutLogs.length > 0 ? buildSessionsFromLogs(workoutLogs) : FALLBACK_SESSIONS),
    [workoutLogs]
  );
  const [sessions, setSessions] = useState(() => baseSessions);

  // Keep sessions in sync when store updates (but only on first real load)
  const [synced, setSynced] = useState(false);
  if (!synced && workoutLogs.length > 0) {
    setSynced(true);
    setSessions(buildSessionsFromLogs(workoutLogs));
  }

  // Modals
  const [addExOpen, setAddExOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // { workout, sessionId }

  // ── dnd sensors ──
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  // Fetch on activeClient change
  const clientId = activeClient?._id || '';
  const prevClientId = useState(clientId)[0];
  if (clientId !== prevClientId) {
    fetchWorkoutLogs({ userId: clientId });
  }

  // ── filtered exercises ──
  const filteredExercises = useMemo(
    () =>
      activeFilter === 'all'
        ? libraryExercises
        : libraryExercises.filter((ex) => ex.category === activeFilter),
    [activeFilter, libraryExercises]
  );

  // ── add exercise to library ──
  const handleAddToLibrary = useCallback((newExercise) => {
    setLibraryExercises((prev) => [...prev, newExercise]);
  }, []);

  // ── dnd handlers ──
  const handleDragStart = useCallback((event) => {
    setActiveDragItem(event.active.data.current);
  }, []);

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    setActiveDragItem(null);
    if (!over) return;

    const activeData = active.data.current;
    const overId = String(over.id);

    // Drop from library onto a day drop zone
    if (activeData?.type === 'library-exercise' && overId.startsWith('drop-')) {
      const sessionId = overId.replace('drop-', '');
      const exercise = activeData.exercise;
      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== sessionId) return session;
          const newWorkout = {
            uid: `${exercise.id}-${Date.now()}`,
            name: exercise.name,
            technique: '',
            stats: [
              { label: 'Sets', val: '—' },
              { label: 'Reps', val: '—' },
              { label: 'Weight', val: '—' },
              { label: 'RPE', val: '—' },
            ],
          };
          return { ...session, workouts: [...session.workouts, newWorkout] };
        })
      );
      return;
    }

    // Reorder inside the same day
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
    }
  }, []);

  // ── change day for a session ──
  const handleDayChange = useCallback((sessionId, newDay) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, day: newDay } : s)));
    // TODO: call backend endpoint when zomilek finishes it
  }, []);

  // ── delete a workout from a session ──
  const handleDeleteWorkout = useCallback((workout, sessionId) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        return { ...session, workouts: session.workouts.filter((w) => w.uid !== workout.uid) };
      })
    );
    // If workout has a real backend _id, delete it from the server too
    if (workout._id && workout._id !== workout.uid) {
      deleteWorkoutLog(workout._id);
    }
  }, [deleteWorkoutLog]);

  // ── open edit modal ──
  const handleOpenEdit = useCallback((workout, sessionId) => {
    setEditTarget({ workout, sessionId });
  }, []);

  // ── save edited workout ──
  const handleSaveEdit = useCallback((updatedWorkout) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== editTarget?.sessionId) return session;
        return {
          ...session,
          workouts: session.workouts.map((w) =>
            w.uid === updatedWorkout.uid ? updatedWorkout : w
          ),
        };
      })
    );
    // TODO: call backend update endpoint when ready
  }, [editTarget]);

  // ── add new day card ──
  const handleAddDay = useCallback(() => {
    const usedDays = sessions.map((s) => s.day);
    const nextDay = DAYS_OF_WEEK.find((d) => !usedDays.includes(d));
    if (!nextDay) return;
    setSessions((prev) => [
      ...prev,
      { id: `day-${Date.now()}`, day: nextDay, tag: 'New Session', workouts: [] },
    ]);
  }, [sessions]);

  // ── delete a day card ──
  const handleDeleteSession = useCallback((sessionId) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  }, []);

  // ── fetch on mount ──
  useState(() => {
    fetchWorkoutLogs({ userId: clientId });
  });

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <Box>
        {/* ── Header ── */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
          <Box>
            <SectionLabel>Coach Dashboard</SectionLabel>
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
              sx={{
                fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
                borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary',
                '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) },
              }}
            >
              {t('coach.workouts.save_template')}
            </Button>
            <Button
              variant="contained"
              startIcon={<PublishIcon />}
              sx={{
                bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
                fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
                borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
                '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
              }}
            >
              {t('coach.workouts.publish_plan')}
            </Button>
          </Box>
        </Box>

        {/* ── Main Grid ── */}
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '280px 1fr' },
          gap: 0, border: '1px solid', borderColor: 'divider',
          borderRadius: 3, overflow: 'hidden',
        }}>

          {/* ── Left: Exercise Library ── */}
          <Box sx={{
            ...getGlowStripe(isDark),
            borderRight: '1px solid', borderColor: 'divider',
            p: 3, bgcolor: 'background.paper',
            display: 'flex', flexDirection: 'column',
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
              <SectionLabel sx={{ mb: 0 }}>{t('coach.workouts.library')}</SectionLabel>
              <Tooltip title="Add custom exercise">
                <IconButton
                  size="small"
                  onClick={() => setAddExOpen(true)}
                  sx={{
                    color: getAccentColor(isDark),
                    border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
                    borderRadius: 1, p: 0.4,
                    '&:hover': { bgcolor: getLimeAlpha(isDark, 0.08) },
                  }}
                >
                  <AddIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Category filter chips */}
            <Box sx={{ display: 'flex', gap: 0.8, mb: 3, flexWrap: 'wrap' }}>
              {EXERCISE_CATEGORIES.map((cat) => {
                const isActive = activeFilter === cat.key;
                return (
                  <Chip
                    key={cat.key}
                    label={cat.label}
                    size="small"
                    onClick={() => setActiveFilter(cat.key)}
                    sx={{
                      fontWeight: 800, fontSize: '0.6rem', fontFamily: FONT, letterSpacing: 1,
                      borderRadius: 1, cursor: 'pointer',
                      bgcolor: isActive ? getAccentColor(isDark) : 'rgba(255,255,255,0.05)',
                      color: isActive ? '#0A0A0A' : 'text.secondary',
                      '&:hover': {
                        bgcolor: isActive ? getAccentColor(isDark) : getLimeAlpha(isDark, 0.08),
                        color: isActive ? '#0A0A0A' : 'primary.main',
                      },
                    }}
                  />
                );
              })}
            </Box>

            {/* Draggable exercise list */}
            <SortableContext
              items={filteredExercises.map((ex) => `library-${ex.id}`)}
              strategy={verticalListSortingStrategy}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, overflowY: 'auto' }}>
                {filteredExercises.length === 0 ? (
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, textAlign: 'center', py: 3 }}>
                    No exercises in this category
                  </Typography>
                ) : (
                  filteredExercises.map((ex) => (
                    <DraggableExercise key={ex.id} exercise={ex} isDark={isDark} />
                  ))
                )}
              </Box>
            </SortableContext>
          </Box>

          {/* ── Right: Planner ── */}
          <Box sx={{ p: 3, bgcolor: 'background.default' }}>
            {isLoadingLogs ? (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' }, gap: 2.5 }}>
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={460} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />
                ))}
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' }, gap: 2.5 }}>
                {sessions.map((session) => (
                  <Paper
                    key={session.id}
                    sx={{
                      ...getGlowStripe(isDark),
                      p: 2.5, borderRadius: 3, bgcolor: 'background.paper',
                      border: '1px solid', borderColor: 'divider',
                      boxShadow: 'none', minHeight: 420,
                      transition: 'border-color 0.3s',
                      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                      display: 'flex', flexDirection: 'column', gap: 2,
                    }}
                  >
                    {/* Day header with dropdown */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <FormControl size="small" variant="standard">
                        <Select
                          value={session.day}
                          onChange={(e) => handleDayChange(session.id, e.target.value)}
                          disableUnderline
                          sx={{
                            fontWeight: 900, fontFamily: FONT, fontSize: '1rem', letterSpacing: 0.5,
                            '& .MuiSelect-select': { p: 0 },
                            '& .MuiSvgIcon-root': { color: 'text.disabled' },
                          }}
                        >
                          {DAYS_OF_WEEK.map((day) => (
                            <MenuItem key={day} value={day} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem' }}>
                              {day.toUpperCase()}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={session.tag}
                          size="small"
                          sx={{
                            fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5, borderRadius: 1,
                            bgcolor: session.workouts.length ? getLimeAlpha(isDark, 0.1) : 'rgba(59,130,246,0.1)',
                            color: session.workouts.length ? getAccentColor(isDark) : '#3b82f6',
                          }}
                        />
                        <Tooltip title="Remove day">
                          <IconButton
                            size="small"
                            sx={{ color: 'text.disabled', p: 0.3, '&:hover': { color: 'error.main' } }}
                            onClick={() => handleDeleteSession(session.id)}
                          >
                            <DeleteIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>

                    {/* Drop zone */}
                    <DayDropZone sessionId={session.id} hasWorkouts={session.workouts.length > 0} isDark={isDark}>
                      {session.workouts.length > 0 ? (
                        <SortableContext
                          items={session.workouts.map((w) => w.uid)}
                          strategy={verticalListSortingStrategy}
                        >
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 1.5 }}>
                            {session.workouts.map((w) => (
                              <SortableWorkoutItem
                                key={w.uid}
                                workout={w}
                                sessionId={session.id}
                                isDark={isDark}
                                t={t}
                                onDelete={handleDeleteWorkout}
                                onEdit={handleOpenEdit}
                              />
                            ))}
                            <Typography
                              variant="caption"
                              sx={{
                                textAlign: 'center', color: 'text.disabled',
                                fontFamily: FONT, fontSize: '0.6rem', letterSpacing: 1,
                                py: 1, opacity: 0.5,
                              }}
                            >
                              {t('coach.workouts.drop_exercise')}
                            </Typography>
                          </Box>
                        </SortableContext>
                      ) : (
                        <Box sx={{
                          flex: 1, display: 'flex', flexDirection: 'column',
                          justifyContent: 'center', alignItems: 'center', gap: 2, py: 4,
                        }}>
                          <FitnessCenter sx={{ fontSize: 36, opacity: 0.08 }} />
                          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.65rem' }}>
                            {t('coach.workouts.no_exercises')}
                          </Typography>
                        </Box>
                      )}
                    </DayDropZone>
                  </Paper>
                ))}

                {/* Add new day card */}
                {sessions.length < 7 && (
                  <Paper
                    onClick={handleAddDay}
                    sx={{
                      p: 2.5, borderRadius: 3, bgcolor: 'background.paper',
                      border: '2px dashed', borderColor: 'divider',
                      boxShadow: 'none', minHeight: 200,
                      display: 'flex', flexDirection: 'column',
                      justifyContent: 'center', alignItems: 'center', gap: 2,
                      cursor: 'pointer', transition: 'all 0.2s',
                      '&:hover': { borderColor: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.02) },
                    }}
                  >
                    <AddIcon sx={{ fontSize: 32, color: 'text.disabled', opacity: 0.4 }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem' }}>
                      ADD DAY
                    </Typography>
                  </Paper>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {/* ── Drag Overlay ── */}
      <DragOverlay>
        {activeDragItem?.type === 'library-exercise' && (
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            p: 1.5, borderRadius: 2, border: '1px solid',
            borderColor: getAccentColor(isDark),
            bgcolor: 'background.paper',
            boxShadow: `0 8px 24px ${getLimeAlpha(isDark, 0.2)}`,
            cursor: 'grabbing',
          }}>
            <Box
              component="img"
              src={activeDragItem.exercise.img}
              sx={{ width: 44, height: 44, borderRadius: 1.5, objectFit: 'cover' }}
            />
            <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.78rem' }}>
              {activeDragItem.exercise.name}
            </Typography>
          </Box>
        )}
      </DragOverlay>

      {/* ── Add Exercise Modal ── */}
      <AddExerciseModal
        open={addExOpen}
        onClose={() => setAddExOpen(false)}
        onAdd={handleAddToLibrary}
        isDark={isDark}
      />

      {/* ── Edit Exercise Modal ── */}
      <EditExerciseModal
        open={Boolean(editTarget)}
        workout={editTarget?.workout || null}
        onClose={() => setEditTarget(null)}
        onSave={handleSaveEdit}
        isDark={isDark}
      />
    </DndContext>
  );
};

export default Workouts;