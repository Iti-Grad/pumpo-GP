import { useState } from 'react';
import {
  Box, Typography, Button, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, InputAdornment,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

/**
 * Props:
 *  open, workout, onClose, onSave, isDark
 */
const EditExerciseModal = ({ open, workout, onClose, onSave, isDark }) => {
  const accent = getAccentColor(isDark);
  const [form, setForm] = useState(null);

  // sync form when workout changes
  if (open && workout && (!form || form.uid !== workout.uid)) {
    setForm({ ...workout, stats: workout.stats.map((s) => ({ ...s })) });
  }
  if (!open && form) {
    setForm(null);
  }

  if (!form) return null;

  const handleField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  const handleStat = (idx, field) => (e) =>
    setForm((prev) => ({ ...prev, stats: prev.stats.map((s, i) => (i === idx ? { ...s, [field]: e.target.value } : s)) }));

  const handleSubmit = () => {
    onSave(form);
    onClose();
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontFamily: FONT, fontSize: '0.82rem', fontWeight: 700,
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
      '&.Mui-focused fieldset': { borderColor: accent },
    },
    '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.78rem' },
    '& .MuiInputLabel-root.Mui-focused': { color: accent },
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3, backgroundImage: 'none' } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '1rem', letterSpacing: 1 }}>EDIT EXERCISE</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.disabled' }}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
        <TextField label="Exercise Name" value={form.name} onChange={handleField('name')} fullWidth size="small" sx={inputSx} />
        <TextField label="Technique / Notes" value={form.technique} onChange={handleField('technique')} fullWidth size="small" placeholder="e.g. Tempo 3-1-0-1" sx={inputSx} />

        <Box>
          <Typography variant="caption" sx={{ fontFamily: FONT, fontSize: '0.7rem', color: 'text.disabled', letterSpacing: 1.5, display: 'block', mb: 1.5 }}>STATS</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
            {form.stats.map((stat, idx) => {
              const lbl = stat.label.toLowerCase();
              const isWeight = lbl === 'weight';
              const isRpe    = lbl === 'rpe';
              const isNum    = ['sets', 'reps', 'weight', 'rpe'].includes(lbl);
              const displayVal = stat.val.replace(/^—$/, '').replace(/kg$/i, '');
              return (
                <Box key={idx} sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                  <TextField label="Label" value={stat.label} onChange={handleStat(idx, 'label')} size="small" fullWidth sx={inputSx} />
                  <TextField
                    label="Value"
                    value={displayVal}
                    onChange={handleStat(idx, 'val')}
                    type={isNum ? 'number' : 'text'}
                    size="small"
                    fullWidth
                    sx={inputSx}
                    inputProps={isNum ? {
                      min: lbl === 'sets' || lbl === 'reps' ? 1 : 0,
                      max: isRpe ? 10 : undefined,
                      step: isRpe ? 0.5 : 1,
                    } : undefined}
                    InputProps={(isWeight || isRpe) ? {
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                            {isWeight ? 'kg' : '/10'}
                          </Typography>
                        </InputAdornment>
                      ),
                    } : undefined}
                  />
                </Box>
              );
            })}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={onClose} sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1, color: 'text.secondary' }}>CANCEL</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{ bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5, borderRadius: 1.5, px: 3, '&:hover': { bgcolor: 'primary.main', boxShadow: `0 4px 16px ${getLimeAlpha(isDark, 0.3)}` } }}
        >
          SAVE CHANGES
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditExerciseModal;
