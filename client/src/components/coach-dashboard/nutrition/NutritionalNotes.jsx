import React from 'react';
import { Box, Typography, Paper, IconButton, TextField } from '@mui/material';
import {
  Edit as EditIcon,
  FormatBold, FormatItalic, FormatListBulleted, Link as LinkIcon,
} from '@mui/icons-material';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const PLACEHOLDERS = {
  metabolicStrategy: 'Describe the metabolic strategy for this phase (e.g. glycogen supercompensation, caloric cycling…)',
  digestionNotes: 'Add digestion management notes (e.g. fasted weight tracking, adjustments to calorie ceiling…)',
};

const NOTE_LABEL_KEYS = {
  metabolicStrategy: 'coach.nutrition.metabolic_strategy',
  digestionNotes: 'coach.nutrition.digestion_notes',
};

/**
 * Props:
 *  notes          — { metabolicStrategy: string, digestionNotes: string }
 *  onUpdateNotes  — (field, value) => void
 *  isDark         — bool
 *  t              — i18n function
 */
const NutritionalNotes = ({ notes, onUpdateNotes, isDark, t, isRTL }) => {
  const accent = getAccentColor(isDark);

  const iconBtnSx = {
    border: '1px solid', borderColor: 'rgba(255,255,255,0.07)', borderRadius: 1.5, color: 'text.secondary',
    transition: 'all 0.2s', '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) },
  };

  const textFieldSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: FONT, fontSize: '0.85rem', fontWeight: 600,
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.25) },
      '&.Mui-focused fieldset': { borderColor: accent },
    },
    '& textarea': { lineHeight: 1.8, color: 'text.primary' },
  };

  return (
    <Paper sx={{ ...getGlowStripe(isDark), borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden' }}>
      {/* Toolbar */}
      <Box sx={{ p: 1.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        <EditIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 900, flex: 1, fontFamily: FONT, letterSpacing: 0.5, fontSize: '0.82rem' }}>
          {t('coach.nutrition.coach_nutritional_notes')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {[<FormatBold />, <FormatItalic />, <FormatListBulleted />, <LinkIcon />].map((icon, i) => (
            <IconButton key={i} size="small" sx={iconBtnSx}>
              {React.cloneElement(icon, { sx: { fontSize: 14 } })}
            </IconButton>
          ))}
        </Box>
      </Box>

      {/* Note fields */}
      <Box sx={{ p: 3, bgcolor: 'background.default', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {['metabolicStrategy', 'digestionNotes'].map((field) => (
          <Box key={field}>
            <Typography
              variant="caption"
              sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 0.8 }}
            >
              {t(NOTE_LABEL_KEYS[field])}
            </Typography>
            <TextField
              multiline
              minRows={2}
              maxRows={6}
              fullWidth
              value={notes[field]}
              onChange={(e) => onUpdateNotes(field, e.target.value)}
              placeholder={PLACEHOLDERS[field]}
              variant="outlined"
              sx={textFieldSx}
              InputProps={{ sx: { p: 1.5, alignItems: 'flex-start' } }}
            />
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

export default NutritionalNotes;
