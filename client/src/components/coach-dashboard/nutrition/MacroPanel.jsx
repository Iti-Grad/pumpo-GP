import { useState } from 'react';
import {
  Box, Typography, LinearProgress, IconButton, Tooltip, TextField, Skeleton,
} from '@mui/material';
import {
  WaterDrop as WaterIcon, Edit as EditIcon, Check as CheckIcon, Close as CloseIcon,
} from '@mui/icons-material';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

// ── Inline editable field ─────────────────────────────────────────────────────
const InlineEditField = ({ value, unit, onSave, isDark, typographyProps = {}, inputWidth = 80, type = 'text' }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const accent = getAccentColor(isDark);

  const handleSave = () => { onSave(draft); setEditing(false); };
  const handleCancel = () => { setDraft(value); setEditing(false); };
  const handleKeyDown = (e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') handleCancel(); };

  if (editing) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TextField
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          type={type}
          autoFocus size="small" variant="outlined"
          inputProps={type === 'number' ? { min: 0, step: 1 } : undefined}
          sx={{
            width: inputWidth,
            '& .MuiOutlinedInput-root': { fontFamily: FONT, fontWeight: 900, fontSize: typographyProps.fontSize || '1.2rem', height: 36, '& fieldset': { borderColor: accent }, '&:hover fieldset': { borderColor: accent }, '&.Mui-focused fieldset': { borderColor: accent } },
            '& input': { p: '6px 8px', color: 'text.primary' },
          }}
        />
        {unit && <Typography variant="caption" sx={{ opacity: 0.5, fontFamily: FONT, fontWeight: 700 }}>{unit}</Typography>}
        <Tooltip title="Save"><IconButton size="small" onClick={handleSave} sx={{ color: accent, p: 0.4 }}><CheckIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>
        <Tooltip title="Cancel"><IconButton size="small" onClick={handleCancel} sx={{ color: 'text.disabled', p: 0.4 }}><CloseIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>
      </Box>
    );
  }

  return (
    <Tooltip title="Click to edit">
      <Box
        onClick={() => setEditing(true)}
        sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.5, cursor: 'pointer', borderRadius: 1, px: 0.5, mx: -0.5, transition: 'background 0.15s', '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) }, '&:hover .edit-hint': { opacity: 1 } }}
      >
        <Typography {...typographyProps}>{value}</Typography>
        {unit && <Typography variant="caption" sx={{ opacity: 0.5, fontFamily: FONT, fontWeight: 700, fontSize: typographyProps.fontSize ? `calc(${typographyProps.fontSize} * 0.55)` : '0.7rem' }}>{unit}</Typography>}
        <EditIcon className="edit-hint" sx={{ fontSize: 11, color: getAccentColor(isDark), opacity: 0, transition: 'opacity 0.15s', ml: 0.5, mb: 0.2 }} />
      </Box>
    </Tooltip>
  );
};

/**
 * Props:
 *  targets     — { calories, protein, carbs, fats, water, sodium }
 *  macros      — [{ key, label, sub, value, unit, ratio, color }]
 *  isLoading   — bool
 *  isDark      — bool
 *  t           — i18n function
 *  onUpdateTarget — (field, rawValue) => void
 */
const MacroPanel = ({ targets, macros, isLoading, isDark, t, isRTL, onUpdateTarget }) => {
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ ...getGlowStripe(isDark), borderRight: '1px solid', borderColor: 'divider', p: 3, bgcolor: 'background.paper' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block' }}>
          {t('coach.nutrition.daily_target')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.58rem', letterSpacing: 1 }}>
          CLICK ANY VALUE TO EDIT
        </Typography>
      </Box>

      {/* Calories */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 1.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontFamily: FONT, fontSize: '0.62rem' }}>
            {t('coach.nutrition.calories')}
          </Typography>
          {isLoading ? (
            <Skeleton variant="text" width={80} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
          ) : (
            <InlineEditField
              value={String(targets.calories)}
              unit="kcal"
              type="number"
              isDark={isDark}
              inputWidth={90}
              onSave={(v) => onUpdateTarget('calories', v)}
              typographyProps={{ variant: 'h4', sx: { fontWeight: 900, fontFamily: FONT, letterSpacing: -1, lineHeight: 1 } }}
            />
          )}
        </Box>
        <LinearProgress
          variant="determinate"
          value={100}
          sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 2, boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.6)}` } }}
        />
      </Box>

      {/* Macros */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 4 }}>
        {isLoading
          ? [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)
          : macros.map((macro) => (
              <Box
                key={macro.key}
                sx={{
                  ...getGlowStripe(isDark), p: 1.5, borderRadius: 2,
                  bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                  border: '1px solid', borderColor: 'divider',
                  display: 'flex', alignItems: 'center', gap: 1.5,
                  transition: 'border-color 0.2s', '&:hover': { borderColor: `${macro.color}40` },
                }}
              >
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: macro.color, boxShadow: `0 0 6px ${macro.color}80`, flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 900, fontSize: '0.72rem', fontFamily: FONT, letterSpacing: 0.5, display: 'block', lineHeight: 1.2 }}>
                    {macro.label.toUpperCase()}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>{macro.sub}</Typography>
                </Box>
                <Box sx={{ textAlign: isRTL ? 'left' : 'right' }}>
                  <InlineEditField
                    value={String(macro.value)}
                    unit={macro.unit}
                    type="number"
                    isDark={isDark}
                    inputWidth={60}
                    onSave={(v) => onUpdateTarget(macro.key, v)}
                    typographyProps={{ variant: 'subtitle2', sx: { fontWeight: 900, fontFamily: FONT, lineHeight: 1.2 } }}
                  />
                  <Typography variant="caption" sx={{ color: macro.color, fontSize: '0.6rem', fontWeight: 700, fontFamily: FONT }}>
                    {macro.ratio}
                  </Typography>
                </Box>
              </Box>
            ))
        }
      </Box>

      {/* Micronutrients */}
      <Box sx={{
        ...getGlowStripe(isDark), p: 2.5, borderRadius: 2,
        bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
        border: `1px solid ${getLimeAlpha(isDark, 0.15)}`, color: 'white',
        transition: 'border-color 0.3s', '&:hover': { borderColor: getLimeAlpha(isDark, 0.3) },
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: accent, letterSpacing: 1.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase' }}>
            {t('coach.nutrition.micronutrients')}
          </Typography>
          <WaterIcon sx={{ color: accent, fontSize: 16 }} />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {[
            { key: 'water', label: t('coach.nutrition.water'), unit: 'L' },
            { key: 'sodium', label: t('coach.nutrition.sodium'), unit: 'g' },
          ].map((item) => (
            <Box key={item.key}>
              <Typography variant="caption" sx={{ opacity: 0.5, fontWeight: 800, display: 'block', mb: 0.5, fontFamily: FONT, letterSpacing: 1, fontSize: '0.62rem' }}>
                {item.label}
              </Typography>
              <InlineEditField
                value={String(targets[item.key])}
                unit={item.unit}
                type="number"
                isDark={isDark}
                inputWidth={60}
                onSave={(v) => onUpdateTarget(item.key, v)}
                typographyProps={{ variant: 'h5', sx: { fontWeight: 900, fontFamily: FONT, lineHeight: 1, color: 'white' } }}
              />
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default MacroPanel;
