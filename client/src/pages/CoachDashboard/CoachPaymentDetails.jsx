import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import PaymentDetails from '../../components/payments/PaymentDetails';
import { voidPaymentService } from '../../services/coachPayments.service';
import usePaymentsStore from '../../store/coach/payments/paymentsStore';

export default function CoachPaymentDetails() {
  const { id } = useParams();
  const { t, isRTL } = useLanguage();
  const { payment, isLoadingPayment, fetchPaymentById } = usePaymentsStore();
  const [isVoiding, setIsVoiding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [reason, setReason] = useState('');

  useEffect(() => { fetchPaymentById(id); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleVoid = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await voidPaymentService(id, reason);
      toast.success(t('payments.void_done'));
      setIsVoiding(false);
      fetchPaymentById(id);
    } catch {
      toast.error(t('payments.void_failed'));
    } finally {
      setIsSaving(false);
    }
  };

  const client = payment?.userId;

  return (
    <>
      <PaymentDetails
        payment={payment}
        isLoading={isLoadingPayment}
        backTo="/coach/dashboard/payments"
        client={client && (
          <Link to={`/coach/dashboard/clients/${client._id}`} style={{ color: 'inherit' }}>
            {client.profile?.fullName || client.username}
          </Link>
        )}
        actions={payment?.status === 'completed' && (
          <Button variant="outlined" color="error" onClick={() => setIsVoiding(true)} sx={{ fontWeight: 700 }}>{t('payments.void')}</Button>
        )}
      />

      <Dialog open={isVoiding} onClose={() => setIsVoiding(false)} maxWidth="xs" fullWidth dir={isRTL ? 'rtl' : 'ltr'}>
        <form onSubmit={handleVoid}>
          <DialogTitle sx={{ fontWeight: 900 }}>{t('payments.void_title')}</DialogTitle>
          <DialogContent>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem', mb: 2 }}>{t('payments.void_text')}</Typography>
            <TextField
              autoFocus required fullWidth size="small" label={t('payments.void_reason')} value={reason}
              onChange={(e) => setReason(e.target.value)} slotProps={{ htmlInput: { maxLength: 300 } }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setIsVoiding(false)} sx={{ color: 'text.secondary' }}>{t('activate.cancel')}</Button>
            <Button type="submit" color="error" variant="contained" disabled={isSaving || reason.trim().length < 3}>{t('payments.void')}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
