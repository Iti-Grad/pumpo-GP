import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography,
} from '@mui/material';
import { History as HistoryIcon, Print as PrintIcon, Publish as PublishIcon, Save as SaveIcon } from '@mui/icons-material';
import { useConfirm } from '../../context/ConfirmDialogContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatDate';
import { clientStatus } from '../../utils/clientStatus';
import PlansDialog from './PlansDialog';
import PlanStatusChip from './PlanStatusChip';

const small = { py: 1, px: 1.8, fontSize: '0.75rem', letterSpacing: 0.5, gap: 0.8 };

/** Name, status and the buttons above both plan editors. */
export default function PlanToolbar({ type, client, editor, isEmpty, onPrint }) {
  const { t, lang, isRTL } = useLanguage();
  const confirm = useConfirm();
  const [dialog, setDialog] = useState(null);
  const [weeks, setWeeks] = useState('4');
  const { form, draft, active, isDirty, isBusy, edit } = editor;

  const hasDraft = Boolean(draft) || isDirty;
  const canPublish = clientStatus(client) === 'active';
  const weeksValid = Number.isInteger(Number(weeks)) && weeks >= 1 && weeks <= 52;

  const ask = async (name, work) => {
    const agreed = await confirm({
      type: 'danger', title: t(`plans.${name}_title`), message: t(`plans.${name}_text`),
      confirmText: t(`plans.${name}`), cancelText: t('plans.cancel'),
    });
    if (agreed) work();
  };

  const handleCopy = (plan) => {
    setDialog(null);
    if (isEmpty) editor.copyFrom(plan);
    else ask('replace', () => editor.copyFrom(plan));
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (weeksValid && !isBusy && await editor.publish(Number(weeks))) setDialog(null);
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
        {hasDraft ? <PlanStatusChip status="draft" /> : active && <PlanStatusChip status="active" />}
        <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
          {hasDraft && `${t(isDirty ? 'plans.unsaved' : 'plans.draft_hint')} `}
          {active
            ? t('plans.client_sees', { title: active.title, number: active.version, date: formatDate(active.endDate, lang) })
            : t('plans.client_sees_nothing')}
        </Typography>
      </Box>

      {!canPublish && (
        <Alert severity="info" sx={{ mb: 2 }} action={<Button component={Link} to={`/coach/dashboard/clients/${client._id}`} color="inherit" size="small" sx={{ py: 0.5 }}>{t('plans.open_client')}</Button>}>
          {t('plans.client_not_active')}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
        <Button variant="contained" sx={small} disabled={isBusy || isEmpty || !canPublish} onClick={() => setDialog('publish')}><PublishIcon sx={{ fontSize: 18 }} />{t('plans.publish')}</Button>
        <Button variant="outlined" sx={small} disabled={isBusy || !isDirty} onClick={editor.save}><SaveIcon sx={{ fontSize: 18 }} />{t('plans.save_draft')}</Button>
        <Button variant="outlined" sx={small} disabled={isBusy} onClick={() => setDialog('plans')}><HistoryIcon sx={{ fontSize: 18 }} />{t('plans.history')}</Button>
        <Button variant="outlined" sx={small} disabled={isEmpty} onClick={onPrint}><PrintIcon sx={{ fontSize: 18 }} />{t('plans.print')}</Button>
        {hasDraft && <Button color="error" sx={small} disabled={isBusy} onClick={() => ask('discard', editor.discard)}>{t('plans.discard')}</Button>}
        {active && <Button color="error" sx={small} disabled={isBusy} onClick={() => ask('withdraw', editor.withdraw)}>{t('plans.withdraw')}</Button>}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 2 }}>
        <TextField size="small" label={t('plans.title')} placeholder={t(`plans.default_title_${type}`)} value={form.title} onChange={(e) => edit({ title: e.target.value })} slotProps={{ htmlInput: { maxLength: 100 }, inputLabel: { shrink: true } }} />
        <TextField size="small" multiline maxRows={6} label={t('plans.description')} value={form.description} onChange={(e) => edit({ description: e.target.value })} slotProps={{ htmlInput: { maxLength: 2000 } }} />
      </Box>

      {dialog === 'plans' && <PlansDialog type={type} client={client} onCopy={handleCopy} onClose={() => setDialog(null)} />}

      <Dialog open={dialog === 'publish'} onClose={() => setDialog(null)} maxWidth="xs" fullWidth dir={isRTL ? 'rtl' : 'ltr'}>
        <form onSubmit={handlePublish}>
          <DialogTitle sx={{ fontWeight: 900 }}>{t('plans.publish_title')}</DialogTitle>
          <DialogContent>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 2.5 }}>
              {t(active ? 'plans.publish_text_replace' : 'plans.publish_text', { name: client.profile?.fullName || client.username })}
            </Typography>
            <TextField autoFocus required fullWidth size="small" type="number" label={t('plans.weeks')} value={weeks} onChange={(e) => setWeeks(e.target.value)} slotProps={{ htmlInput: { min: 1, max: 52, step: 1 } }} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setDialog(null)} sx={{ ...small, color: 'text.secondary' }}>{t('plans.cancel')}</Button>
            <Button type="submit" variant="contained" sx={small} disabled={!weeksValid || isBusy}>{t('plans.publish')}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
