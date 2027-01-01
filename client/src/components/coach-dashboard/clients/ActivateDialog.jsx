import { useEffect, useRef, useState } from 'react';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, TextField, Typography,
} from '@mui/material';
import { useLanguage } from '../../../context/LanguageContext';
import { fetchMyPackagesService } from '../../../services/coachPackages.service';
import { activateSubscriptionService } from '../../../services/coachPayments.service';
import { formatDate } from '../../../utils/formatDate';
import { formatMoney } from '../../../utils/formatMoney';

const METHODS = ['instapay', 'vodafone_cash', 'bank_transfer', 'cash', 'other'];
const DAY = 24 * 60 * 60 * 1000;
const newRequestId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

/** First activation or renewal of one client. Mounted only while it is open, so it always starts empty. */
export default function ActivateDialog({ client, onClose, onDone }) {
  const { t, lang, isRTL } = useLanguage();
  const [packages, setPackages] = useState(null);
  const [form, setForm] = useState({ packageId: '', amount: '', durationDays: '', paymentMethod: '', reference: '', note: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  // One number for this opening of the form: if it is sent twice, the server counts it once
  const requestId = useRef(newRequestId());

  const choose = (pkg) => setForm((f) => ({ ...f, packageId: pkg._id, amount: String(pkg.price), durationDays: String(pkg.durationDays) }));

  useEffect(() => {
    fetchMyPackagesService()
      .then((res) => {
        const active = res.data.data.filter((p) => p.isActive);
        setPackages(active);
        if (active.length === 1) choose(active[0]);
      })
      .catch(() => { setPackages([]); setError(t('activate.failed')); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const amount = Number(form.amount);
  const days = Number(form.durationDays);
  const isFree = form.amount !== '' && amount === 0;
  const isValid = form.packageId && form.amount !== '' && amount >= 0 && Number.isInteger(days) && days >= 1 && days <= 1095
    && (isFree || form.paymentMethod);

  const { state, endsAt } = client.subscription ?? {};
  const isActive = state === 'active';
  // eslint-disable-next-line react-hooks/purity -- a preview; the server decides the real date
  const from = isActive ? new Date(endsAt).getTime() : Date.now();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || isSaving) return;
    setIsSaving(true);
    setError('');
    try {
      const res = await activateSubscriptionService(client._id, {
        packageId: form.packageId,
        amount,
        durationDays: days,
        ...(!isFree && { paymentMethod: form.paymentMethod }),
        reference: isFree ? '' : form.reference,
        note: form.note,
        requestId: requestId.current,
      });
      onDone(res.data.data.subscription);
    } catch (err) {
      const isUsed = err?.response?.data?.errors?.some?.((x) => x.code === 'RECEIPT_USED');
      setError(isUsed ? t('activate.receipt_used') : t('activate.failed'));
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onClose={isSaving ? undefined : onClose} maxWidth="xs" fullWidth dir={isRTL ? 'rtl' : 'ltr'}>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 900 }}>{t(state === 'waiting' ? 'activate.title' : 'activate.title_renew')}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
            {client.profile?.fullName || client.username}
          </Typography>
          {packages?.length === 0 && !error && <Alert severity="info">{t('activate.no_packages')}</Alert>}
          <TextField
            select required size="small" label={t('activate.package')} value={form.packageId}
            onChange={(e) => choose(packages.find((p) => p._id === e.target.value))}
            disabled={!packages?.length}
          >
            {(packages ?? []).map((p) => (
              <MenuItem key={p._id} value={p._id}>{p.title} · {formatMoney(p.price, lang)}</MenuItem>
            ))}
          </TextField>
          <TextField
            required size="small" type="number" label={t('activate.amount')} value={form.amount} onChange={set('amount')}
            helperText={isFree ? t('activate.free') : ''}
            slotProps={{ htmlInput: { min: 0, step: 'any' }, input: { endAdornment: <InputAdornment position="end">{t('payments.egp')}</InputAdornment> } }}
          />
          <TextField
            required size="small" type="number" label={t('activate.days')} value={form.durationDays} onChange={set('durationDays')}
            slotProps={{ htmlInput: { min: 1, max: 1095, step: 1 } }}
          />
          {!isFree && (
            <>
              <TextField select required size="small" label={t('payments.method')} value={form.paymentMethod} onChange={set('paymentMethod')}>
                {METHODS.map((m) => <MenuItem key={m} value={m}>{t(`payments.method_${m}`)}</MenuItem>)}
              </TextField>
              <TextField
                size="small" label={t('activate.reference')} value={form.reference} onChange={set('reference')}
                helperText={t('activate.reference_hint')} slotProps={{ htmlInput: { maxLength: 100, dir: 'ltr' } }}
              />
            </>
          )}
          <TextField
            size="small" label={t('activate.note')} value={form.note} onChange={set('note')} multiline
            slotProps={{ htmlInput: { maxLength: 500 } }}
          />
          {isValid && (
            <Alert severity="success" icon={false}>
              {t(isActive ? 'activate.until_renew' : 'activate.until', {
                date: formatDate(from + days * DAY, lang), current: formatDate(endsAt, lang),
              })}
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={isSaving} sx={{ color: 'text.secondary' }}>{t('activate.cancel')}</Button>
          <Button type="submit" variant="contained" disabled={!isValid || isSaving} sx={{ fontWeight: 800 }}>
            {t(isSaving ? 'activate.saving' : state === 'waiting' ? 'activate.confirm' : 'activate.confirm_renew')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
