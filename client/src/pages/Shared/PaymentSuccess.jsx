import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Typography, CircularProgress, Button } from '@mui/material';
import API from '../../services/api';
import toast from 'react-hot-toast';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const navigate = useNavigate();
  const [status, setStatus] = useState(sessionId ? 'loading' : 'error'); // loading | success | error
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    if (!sessionId) return;
    const verify = async () => {
      try {
        const res = await API.get(`/payments/verify-session/${sessionId}`);
        const data = res.data.data;
        if (data.status === 'paid') {
          setPayment(data);
          setStatus('success');
        } else {
          setStatus('error');
        }
      } catch (error) {
        setStatus('error');
        toast.error(error.response?.data?.message || 'Payment verification failed');
      }
    };
    verify();
  }, [sessionId]);

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'background.default',
      gap: 2,
      px: 2,
      textAlign: 'center',
    }}>
      {status === 'loading' && (
        <>
          <CircularProgress color="primary" />
          <Typography color="text.secondary">Verifying your payment...</Typography>
        </>
      )}
      {status === 'success' && (
        <>
          <Typography variant="h4" color="primary" sx={{ fontWeight: 800 }}>
            ✅ Payment Successful!
          </Typography>
          <Typography color="text.secondary">
            {payment?.amount_total != null &&
              `${payment.amount_total.toLocaleString()} ${(payment.currency || 'usd').toUpperCase()} — `}
            Your subscription is now active and your coach has been notified.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/dashboard/payments')} sx={{ mt: 1 }}>
            View My Payments
          </Button>
        </>
      )}
      {status === 'error' && (
        <>
          <Typography variant="h5" color="error" sx={{ fontWeight: 800 }}>
            ❌ We couldn't confirm this payment
          </Typography>
          <Typography color="text.secondary">
            If you were charged, your subscription will still be activated automatically.
            Check your payments page or contact support.
          </Typography>
          <Button variant="outlined" onClick={() => navigate('/dashboard/payments')} sx={{ mt: 1 }}>
            Go to My Payments
          </Button>
        </>
      )}
    </Box>
  );
}
