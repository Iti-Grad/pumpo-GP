import { Box, Typography, Chip, IconButton, Tooltip } from '@mui/material';
import { Add as AddIcon, DragIndicator as DragIcon } from '@mui/icons-material';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getGlowStripe, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const DraggableExercise = ({ exercise, isDark, accent }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: `library-${exercise.id}`,
    data: { type: 'library-exercise', exercise },
  });

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), opacity: isDragging ? 0.4 : 1, cursor: isDragging ? 'grabbing' : 'grab' }}
      {...attributes}
      {...listeners}
      sx={{
        ...getGlowStripe(isDark),
        display: 'flex', alignItems: 'center', gap: 1.5,
        p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider',
        transition: 'all 0.2s',
        '&:hover': { borderColor: getLimeAlpha(isDark, 0.3), bgcolor: getLimeAlpha(isDark, 0.03), boxShadow: `0 0 16px ${getLimeAlpha(isDark, 0.06)}` },
      }}
    >
      <DragIcon sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0 }} />
      <Box component="img" src={exercise.img} sx={{ width: 44, height: 44, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }} />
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

/**
 * Props:
 *  exercises      — filtered exercise array
 *  activeFilter   — string key
 *  categories     — [{ key, label }]
 *  onFilterChange — (key) => void
 *  onOpenAdd      — () => void  (opens AddExerciseModal)
 *  isDark, accent
 */
const ExerciseLibrary = ({ exercises, activeFilter, categories, onFilterChange, onOpenAdd, isDark, accent, isRTL }) => (
  <Box sx={{ ...getGlowStripe(isDark), borderRight: isRTL ? 'none' : '1px solid', borderLeft: isRTL ? '1px solid' : 'none', borderColor: 'divider', p: 3, bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase' }}>
        Exercise Library
      </Typography>
      <Tooltip title="Add custom exercise">
        <IconButton size="small" onClick={onOpenAdd} sx={{ color: accent, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1, p: 0.4, '&:hover': { bgcolor: getLimeAlpha(isDark, 0.08) } }}>
          <AddIcon sx={{ fontSize: 14 }} />
        </IconButton>
      </Tooltip>
    </Box>

    <Box sx={{ display: 'flex', gap: 0.8, mb: 3, flexWrap: 'wrap' }}>
      {categories.map((cat) => {
        const active = activeFilter === cat.key;
        return (
          <Chip
            key={cat.key}
            label={cat.label}
            size="small"
            onClick={() => onFilterChange(cat.key)}
            sx={{
              fontWeight: 800, fontSize: '0.6rem', fontFamily: FONT, letterSpacing: 1,
              borderRadius: 1, cursor: 'pointer',
              bgcolor: active ? accent : 'rgba(255,255,255,0.05)',
              color: active ? '#0A0A0A' : 'text.secondary',
              '&:hover': { bgcolor: active ? accent : getLimeAlpha(isDark, 0.08), color: active ? '#0A0A0A' : accent },
            }}
          />
        );
      })}
    </Box>

    <SortableContext items={exercises.map((ex) => `library-${ex.id}`)} strategy={verticalListSortingStrategy}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, overflowY: 'auto' }}>
        {exercises.length === 0 ? (
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, textAlign: 'center', py: 3 }}>
            No exercises in this category
          </Typography>
        ) : (
          exercises.map((ex) => <DraggableExercise key={ex.id} exercise={ex} isDark={isDark} accent={accent} />)
        )}
      </Box>
    </SortableContext>
  </Box>
);

export default ExerciseLibrary;
