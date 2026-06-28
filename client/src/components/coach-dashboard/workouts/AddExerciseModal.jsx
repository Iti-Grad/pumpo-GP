import { useState } from 'react';
import {
  Box, Typography, Button, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, Select, MenuItem,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const EXERCISE_CATEGORIES = [
  { key: 'strength', label: 'Strength' },
  { key: 'hypertrophy', label: 'Hypertrophy' },
  { key: 'mobility', label: 'Mobility' },
  { key: 'flexibility', label: 'Flexibility' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'endurance', label: 'Endurance' },
];

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200';

/**
 * Props:
 *  open, onClose, onAdd, isDark
 */
const AddExerciseModal = ({ open, onClose, onAdd, isDark }) => {
  const accent = getAccentColor(isDark);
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
      img: form.img.trim() || DEFAULT_IMG,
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
      '&.Mui-focused fieldset': { borderColor: accent },
    },
    '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.8rem' },
    '& .MuiInputLabel-root.Mui-focused': { color: accent },
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3, backgroundImage: 'none' } }}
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
        <TextField label="Exercise Name" value={form.name} onChange={handleChange('name')} fullWidth size="small" sx={inputSx} />
        <TextField label="Target / Muscle Group" value={form.target} onChange={handleChange('target')} fullWidth size="small" placeholder="e.g. Lower Body / Compound" sx={inputSx} />

        <FormControl fullWidth size="small" sx={inputSx}>
          <Typography variant="caption" sx={{ fontFamily: FONT, fontSize: '0.72rem', color: 'text.disabled', mb: 0.5, letterSpacing: 1 }}>CATEGORY</Typography>
          <Select
            value={form.category}
            onChange={handleChange('category')}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.3) }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent } }}
          >
            {EXERCISE_CATEGORIES.map((cat) => (
              <MenuItem key={cat.key} value={cat.key} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.82rem' }}>{cat.label}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField label="Image URL (optional)" value={form.img} onChange={handleChange('img')} fullWidth size="small" placeholder="https://..." sx={inputSx} />

        {form.name && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2), bgcolor: getLimeAlpha(isDark, 0.03) }}>
            <Box component="img" src={form.img || DEFAULT_IMG} sx={{ width: 40, height: 40, borderRadius: 1, objectFit: 'cover' }} onError={(e) => { e.target.src = DEFAULT_IMG; }} />
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.8rem' }}>{form.name}</Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT }}>{form.target || 'General'} · {form.category}</Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={handleClose} sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1, color: 'text.secondary' }}>CANCEL</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!form.name.trim()}
          sx={{ bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5, borderRadius: 1.5, px: 3, '&:hover': { bgcolor: 'primary.main', boxShadow: `0 4px 16px ${getLimeAlpha(isDark, 0.3)}` }, '&.Mui-disabled': { opacity: 0.4 } }}
        >
          ADD TO LIBRARY
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddExerciseModal;
