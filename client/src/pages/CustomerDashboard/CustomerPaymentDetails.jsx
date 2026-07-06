import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Chip, Button, Skeleton, Divider, Avatar } from '@mui/material';
import { ArrowBack as BackIcon, Print as PrintIcon } from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import usePaymentsStore from '../../store/customer/payments/paymentsStore';

const STATUS_COLORS = { completed: '#22c55e', pending: '#f59e0b', failed: '#ef4444' };

export default function CustomerPaymentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const { payment, isLoadingPayment, fetchPaymentById } = usePaymentsStore();

  useEffect(() => {
    if (id) fetchPaymentById(id);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const cardSx = {
    ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3,
    bgcolor: 'background.paper', p: 3,
  };
  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  const row = (label, value) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1.2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>{label}</Typography>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}>{value ?? '—'}</Typography>
    </Box>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/dashboard/payments')} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.72rem', letterSpacing: 1.5, color: 'text.disabled' }}>
          BACK
        </Button>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>My Dashboard</SectionLabel>
        <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
          PAYMENT DETAILS
        </Typography>
      </Box>

      {isLoadingPayment ? (
        <Skeleton variant="rounded" height={360} sx={skeletonSx} />
      ) : payment ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 560 }}>
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel>Invoice</SectionLabel>
              <Chip
                label={(payment.status || 'pending').toUpperCase()}
                size="small"
                sx={{
                  bgcolor: `${STATUS_COLORS[payment.status] || '#f59e0b'}18`,
                  color: STATUS_COLORS[payment.status] || '#f59e0b',
                  fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1,
                }}
              />
            </Box>

            <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '2rem', color: '#22c55e', mb: 3 }}>
              ${Number(payment.amount || 0).toFixed(2)}
            </Typography>

            {row('Transaction ID', payment.transactionId)}
            {row('Payment Method', payment.paymentMethod)}
            {row('Date', payment.createdAt ? new Date(payment.createdAt).toLocaleString('en-GB') : '—')}
            {row('Coach', payment.coachId?.fullName || payment.coachId?.email || '—')}
            {payment.subscriptionId && row('Subscription Package', payment.subscriptionId?.title || payment.subscriptionId?._id)}
          </Box>

          <Button
            startIcon={<PrintIcon />}
            onClick={() => window.print()}
            sx={{
              alignSelf: 'flex-start', fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5,
              color: accent, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2), borderRadius: 1.5, px: 2, py: 1,
              '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.05) },
            }}
          >
            PRINT RECEIPT
          </Button>
        </Box>
      ) : (
        <Typography sx={{ color: 'text.disabled', fontFamily: FONT }}>Payment not found.</Typography>
      )}
    </Box>
  );
}