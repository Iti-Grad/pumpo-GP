import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { useLanguage } from '../../../context/LanguageContext';
import API from '../../../services/api';

/** Erases a client for good. The coach types the client's email, so a wrong click is never enough. */
export default function EraseDialog({ client, onClose, onDone }) {
  const { t, isRTL } = useLanguage();
  const [email, setEmail] = useState('');
  const [isErasing, setIsErasing] = useState(false);
  const [failed, setFailed] = useState(false);
  const matches = email.trim().toLowerCase() === client.email;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!matches || isErasing) return;
    setIsErasing(true);
    setFailed(false);
    try {
      await API.delete(`/coach/clients/${client._id}`, { data: { email } });
      onDone();
    } catch {
      setFailed(true);
      setIsErasing(false);
    }
  };

  return (
    <Dialog open onClose={isErasing ? undefined : onClose} maxWidth="xs" fullWidth dir={isRTL ? 'rtl' : 'ltr'}>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 900 }}>{t('erase.title', { name: client.profile?.fullName || client.username })}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Alert severity="warning">{t('erase.warning')}</Alert>
          <Typography sx={{ fontSize: '0.9rem' }}>{t('erase.type_email')} <b><bdi>{client.email}</bdi></b></Typography>
          <TextField autoFocus size="small" label={t('erase.email')} value={email} onChange={(e) => setEmail(e.target.value)} slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'off' } }} />
          {failed && <Alert severity="error">{t('erase.failed')}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={isErasing} sx={{ color: 'text.secondary' }}>{t('activate.cancel')}</Button>
          <Button type="submit" variant="contained" color="error" disabled={!matches || isErasing} sx={{ fontWeight: 800 }}>{t(isErasing ? 'erase.erasing' : 'erase.confirm')}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
