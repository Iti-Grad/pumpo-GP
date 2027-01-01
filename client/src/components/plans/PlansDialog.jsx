import { useEffect, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { fetchPlansService } from '../../services/plans.service';
import ClientPicker from './ClientPicker';
import PlanList from './PlanList';

/** A client's plans, old and new. Any client's plan can be copied into the editor. Mounted only while open. */
export default function PlansDialog({ type, client, onCopy, onClose }) {
  const { t, isRTL } = useLanguage();
  const [source, setSource] = useState(client);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchPlansService(type, { userId: source._id })
      .then(({ docs }) => { if (!cancelled) setResult({ clientId: source._id, docs }); })
      .catch(() => { if (!cancelled) setResult({ clientId: source._id, docs: [] }); });
    return () => { cancelled = true; };
  }, [type, source._id]);

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth dir={isRTL ? 'rtl' : 'ltr'}>
      <DialogTitle sx={{ fontWeight: 900 }}>{t('plans.history')}</DialogTitle>
      <DialogContent>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem', mb: 2 }}>{t('plans.history_hint')}</Typography>
        <Box sx={{ pt: 1, mb: 2 }}><ClientPicker value={source} onChange={setSource} /></Box>
        {result?.clientId === source._id
          ? <PlanList type={type} plans={result.docs} onCopy={onCopy} />
          : <Skeleton variant="rounded" height={120} />}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={onClose} sx={{ py: 1 }}>{t('plans.close')}</Button></DialogActions>
    </Dialog>
  );
}
