import { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, IconButton, Typography, FormControlLabel, Switch,
  InputAdornment,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { getGlowStripe, getLimeAlpha, FONT } from '../../../theme/glowStripe';

const emptyForm = { title: '', description: '', price: '', durationDays: '30', isActive: true };

export default function PackageFormModal({ open, onClose, onSubmit, editingPackage, isSaving, accent, isDark, t }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) {
      setForm(editingPackage
        ? {
            title: editingPackage.title || '',
            description: editingPackage.description || '',
            price: String(editingPackage.price ?? ''),
            durationDays: String(editingPackage.durationDays ?? ''),
            isActive: editingPackage.isActive ?? true,
          }
        : emptyForm);
    }
  }, [open, editingPackage]);

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })),
  });

  const isValid = form.title.trim().length >= 3 && Number(form.price) >= 0 && Number(form.durationDays) >= 1;

  const handleSubmit = () => {
    if (!isValid) return;
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      durationDays: Number(form.durationDays),
      ...(editingPackage ? { isActive: form.isActive } : {}),
    };
    onSubmit(payload);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15), borderRadius: 3 } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', letterSpacing: 2, textTransform: 'uppercase' }}>
          {editingPackage ? t('coach.packages.edit_title') : t('coach.packages.new_package')}
        </Typography>
        <IconButton onClick={onClose} size="small" sx={{ color: 'text.disabled' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField label={t('coach.packages.field_title')} {...field('title')} fullWidth size="small" />
        <TextField label={t('coach.packages.field_description')} {...field('description')} fullWidth size="small" multiline rows={2} />
        <TextField
          label={t('coach.packages.field_price')} {...field('price')} type="number" fullWidth size="small"
          slotProps={{ input: { startAdornment: <InputAdornment position="start">$</InputAdornment> } }}
        />
        <TextField
          label={t('coach.packages.field_duration')} {...field('durationDays')} type="number" fullWidth size="small"
          slotProps={{ input: { endAdornment: <InputAdornment position="end">{t('coach.packages.days')}</InputAdornment> } }}
        />
        {editingPackage && (
          <FormControlLabel
            control={
              <Switch
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
            }
            label={form.isActive ? t('coach.packages.status_active') : t('coach.packages.status_inactive')}
          />
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose} disabled={isSaving}
          sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 2 }}
        >
          {t('coach.packages.cancel')}
        </Button>
        <Button
          onClick={handleSubmit} disabled={isSaving || !isValid}
          sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}
        >
          {isSaving ? t('coach.packages.saving') : t('coach.packages.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
