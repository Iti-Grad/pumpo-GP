import { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Chip, Avatar,
  IconButton, Tooltip, Skeleton, TextField,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

// ── Inline editable cell ──────────────────────────────────────────────────────
// When `children` is provided they are shown in view mode (for custom styling).
// When omitted the raw `value` string is shown.
const EditableCell = ({ value, onChange, placeholder = 'Click to edit', isDark, multiline = false, wrapSx = {}, children }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const accent = getAccentColor(isDark);

  useEffect(() => { if (!editing) setDraft(value); }, [value, editing]);

  const commit = () => { if (draft !== value) onChange(draft); setEditing(false); };
  const discard = () => { setDraft(value); setEditing(false); };

  if (editing) {
    return (
      <TextField
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !multiline) commit();
          if (e.key === 'Escape') discard();
        }}
        autoFocus
        size="small"
        multiline={multiline}
        rows={multiline ? 2 : undefined}
        variant="outlined"
        placeholder={placeholder}
        fullWidth
        sx={{
          '& .MuiOutlinedInput-root': {
            fontFamily: FONT, p: 0,
            '& fieldset': { borderColor: getLimeAlpha(isDark, 0.25) },
            '&.Mui-focused fieldset': { borderColor: accent },
          },
          '& input, & textarea': { p: '4px 8px', fontFamily: FONT },
        }}
      />
    );
  }

  return (
    <Box
      onClick={() => { setDraft(value); setEditing(true); }}
      sx={{
        cursor: 'text', borderRadius: 0.5, transition: 'all 0.15s',
        '&:hover': { bgcolor: getLimeAlpha(isDark, 0.05), outline: `1px dashed ${getLimeAlpha(isDark, 0.18)}`, outlineOffset: 2 },
        ...wrapSx,
      }}
    >
      {children ?? (value || <Box component="span" sx={{ opacity: 0.3, fontStyle: 'italic', fontSize: '0.8em' }}>{placeholder}</Box>)}
    </Box>
  );
};

// ── Source row (one food/macro entry inside a meal) ───────────────────────────
const SourceRow = ({ source, mealIndex, srcIndex, isDark, onUpdateSource, onDeleteSource }) => (
  <Box
    sx={{
      p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider',
      bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
      gridColumn: source.full ? 'span 3' : 'auto',
      position: 'relative',
      transition: 'border-color 0.2s', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
      '&:hover .src-del': { opacity: 1 },
    }}
  >
    {/* Editable label */}
    <EditableCell
      value={source.label}
      onChange={(v) => onUpdateSource(mealIndex, srcIndex, 'label', v.toUpperCase())}
      placeholder="LABEL"
      isDark={isDark}
      wrapSx={{ mb: 0.5 }}
    >
      <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, color: 'text.disabled', display: 'block', letterSpacing: 1, fontFamily: FONT }}>
        {source.label}
      </Typography>
    </EditableCell>

    {/* Editable value */}
    <EditableCell
      value={source.val}
      onChange={(v) => onUpdateSource(mealIndex, srcIndex, 'val', v)}
      placeholder="Enter value…"
      isDark={isDark}
    >
      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.82rem', fontFamily: FONT }}>{source.val || '—'}</Typography>
    </EditableCell>

    {/* Delete source */}
    <Tooltip title="Remove row">
      <IconButton
        className="src-del"
        size="small"
        onClick={() => onDeleteSource(mealIndex, srcIndex)}
        sx={{ position: 'absolute', top: 4, right: 4, opacity: 0, transition: 'opacity 0.15s', p: 0.3, color: 'text.disabled', '&:hover': { color: 'error.main' } }}
      >
        <DeleteIcon sx={{ fontSize: 11 }} />
      </IconButton>
    </Tooltip>
  </Box>
);

// ── Meal card ─────────────────────────────────────────────────────────────────
const MealCard = ({ meal, mealIndex, isDark, isRTL, onDeleteMeal, onUpdateMeal, onAddSource, onDeleteSource, onUpdateSource }) => {
  const accent = getAccentColor(isDark);
  return (
    <Box sx={{ display: 'flex', gap: 2 }}>
      {/* Number badge */}
      <Avatar
        sx={{
          bgcolor: mealIndex === 0 ? accent : 'rgba(255,255,255,0.04)',
          color: mealIndex === 0 ? '#0A0A0A' : 'text.secondary',
          border: '1px solid', borderColor: mealIndex === 0 ? accent : 'divider',
          fontWeight: 900, fontFamily: FONT, width: 40, height: 40, fontSize: '1rem', flexShrink: 0,
        }}
      >
        {meal.num}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        {/* Header row: name + time + tag + delete */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box sx={{ flex: 1, mr: 1 }}>
            {/* Editable meal name */}
            <EditableCell
              value={meal.name}
              onChange={(v) => onUpdateMeal(mealIndex, 'name', v)}
              placeholder="Meal name…"
              isDark={isDark}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.3, lineHeight: 1 }}>
                {meal.name}
              </Typography>
            </EditableCell>

            <Box sx={{ display: 'flex', gap: 1, mt: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Editable time */}
              <EditableCell
                value={meal.time}
                onChange={(v) => onUpdateMeal(mealIndex, 'time', v)}
                placeholder="HH:MM AM"
                isDark={isDark}
              >
                <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, fontFamily: FONT, fontSize: '0.62rem' }}>
                  {meal.time}
                </Typography>
              </EditableCell>

              {/* Editable tag */}
              <EditableCell
                value={meal.tag}
                onChange={(v) => onUpdateMeal(mealIndex, 'tag', v)}
                placeholder="Tag…"
                isDark={isDark}
              >
                <Chip
                  label={meal.tag}
                  size="small"
                  sx={{ height: 16, fontSize: '0.55rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5, borderRadius: 1, bgcolor: 'rgba(59,130,246,0.1)', color: '#3b82f6', pointerEvents: 'none' }}
                />
              </EditableCell>
            </Box>
          </Box>

          {/* Delete meal */}
          <Tooltip title="Delete meal">
            <IconButton
              size="small"
              onClick={() => onDeleteMeal(mealIndex)}
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1.5, color: 'text.secondary', transition: 'all 0.2s', '&:hover': { borderColor: 'error.main', color: 'error.main', bgcolor: 'rgba(239,68,68,0.06)' } }}
            >
              <DeleteIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Sources grid */}
        {meal.sources.length > 0 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: 1.5, mb: 1.5 }}>
            {meal.sources.map((s, j) => (
              <SourceRow
                key={j}
                source={s}
                mealIndex={mealIndex}
                srcIndex={j}
                isDark={isDark}
                onUpdateSource={onUpdateSource}
                onDeleteSource={onDeleteSource}
              />
            ))}
          </Box>
        )}

        {/* Add food row */}
        <Button
          size="small"
          startIcon={<AddIcon sx={{ fontSize: 12 }} />}
          onClick={() => onAddSource(mealIndex)}
          sx={{
            color: 'text.disabled', fontWeight: 800, fontFamily: FONT, letterSpacing: 1, fontSize: '0.62rem',
            border: `1px dashed ${getLimeAlpha(isDark, 0.15)}`, borderRadius: 1.5, px: 1.5, py: 0.4,
            '&:hover': { color: getAccentColor(isDark), borderColor: getLimeAlpha(isDark, 0.4), bgcolor: getLimeAlpha(isDark, 0.04) },
          }}
        >
          ADD FOOD
        </Button>
      </Box>
    </Box>
  );
};

// ── MealBuilder ───────────────────────────────────────────────────────────────
const MealBuilder = ({
  meals, isLoading, isDark, t, isRTL,
  onAddMeal, onDeleteMeal, onUpdateMeal,
  onAddSource, onDeleteSource, onUpdateSource,
}) => {
  const accent = getAccentColor(isDark);

  return (
    <Paper sx={{ ...getGlowStripe(isDark), p: 0, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden', mb: 3 }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5 }}>
          {t('coach.nutrition.builder')}
        </Typography>
        <Button
          size="small"
          startIcon={<AddIcon />}
          onClick={onAddMeal}
          sx={{ color: accent, fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem', border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5, '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) } }}
        >
          {t('coach.nutrition.add_meal')}
        </Button>
      </Box>

      {/* Meal list */}
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {isLoading ? (
          [0, 1, 2].map((i) => (
            <Box key={i} sx={{ display: 'flex', gap: 2 }}>
              <Skeleton variant="circular" width={40} height={40} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="40%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                <Skeleton variant="rounded" height={60} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 2, mt: 1 }} />
              </Box>
            </Box>
          ))
        ) : meals.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.7rem' }}>
              No meals yet — click ADD MEAL to start
            </Typography>
          </Box>
        ) : (
          meals.map((meal, i) => (
            <MealCard
              key={i}
              meal={meal}
              mealIndex={i}
              isDark={isDark}
              isRTL={isRTL}
              onDeleteMeal={onDeleteMeal}
              onUpdateMeal={onUpdateMeal}
              onAddSource={onAddSource}
              onDeleteSource={onDeleteSource}
              onUpdateSource={onUpdateSource}
            />
          ))
        )}
      </Box>
    </Paper>
  );
};

export default MealBuilder;
