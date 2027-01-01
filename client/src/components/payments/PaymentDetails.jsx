import { useNavigate } from 'react-router-dom';
import { Box, Button, Chip, Skeleton, Typography, useTheme } from '@mui/material';
import { ArrowBack as BackIcon, Print as PrintIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import { formatDate } from '../../utils/formatDate';
import { formatMoney } from '../../utils/formatMoney';
import EmptyState from '../ui/EmptyState';
import SectionLabel from '../ui/SectionLabel';
import { PAYMENT_STATUS } from './paymentStatus';

const Row = ({ label, children }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
    <Typography sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>{label}</Typography>
    <Typography component="div" sx={{ fontWeight: 700, fontSize: '0.85rem', textAlign: 'end', overflowWrap: 'anywhere' }}>{children || '—'}</Typography>
  </Box>
);

/** One payment as a receipt. The coach also sees the client, their own notes, and `actions`. */
export default function PaymentDetails({ payment, isLoading, backTo, client, actions }) {
  const navigate = useNavigate();
  const { t, isRTL, lang } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';
  const accent = getAccentColor(isDark);
  const status = PAYMENT_STATUS[payment?.status];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      <Button onClick={() => navigate(backTo)} sx={{ gap: 1, mb: 3, fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>
        <BackIcon sx={{ fontSize: 16, transform: isRTL ? 'scaleX(-1)' : 'none' }} />
        {t('payments.back')}
      </Button>
      <Typography variant="h4" sx={{ fontWeight: 900, mb: 3 }}>{t('payments.details_title')}</Typography>

      {isLoading ? (
        <Skeleton variant="rounded" height={360} sx={{ maxWidth: 560, borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />
      ) : !payment ? (
        <EmptyState title={t('payments.not_found')} />
      ) : (
        <Box sx={{ maxWidth: 560 }}>
          <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel sx={{ mb: 0 }}>{payment.packageTitle}</SectionLabel>
              <Chip size="small" label={t(`payments.status_${payment.status}`)} sx={{ bgcolor: `${status?.color}18`, color: status?.color, fontWeight: 800 }} />
            </Box>
            <Typography sx={{
              fontWeight: 900, fontSize: '2rem', mb: 2, color: status?.color,
              textDecoration: payment.status === 'voided' ? 'line-through' : 'none',
            }}>
              {formatMoney(payment.amount, lang, payment.currency)}
            </Typography>

            {client && <Row label={t('payments.col_client')}>{client}</Row>}
            <Row label={t('payments.method')}>{t(`payments.method_${payment.paymentMethod}`)}</Row>
            <Row label={t('payments.reference')}>{payment.reference}</Row>
            <Row label={t('payments.date')}>{formatDate(payment.createdAt, lang)}</Row>
            <Row label={t('payments.days')}>{payment.durationDays.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</Row>
            {payment.status === 'completed' && (
              <Row label={t('payments.period')}>{formatDate(payment.periodStart, lang)} – {formatDate(payment.periodEnd, lang)}</Row>
            )}
            {payment.note && <Row label={t('payments.note')}>{payment.note}</Row>}
            {payment.voidedAt && <Row label={t('payments.voided_on')}>{formatDate(payment.voidedAt, lang)}</Row>}
            {payment.voidReason && <Row label={t('payments.void_reason')}>{payment.voidReason}</Row>}
          </Box>

          <Box sx={{ display: 'flex', gap: 1.5, mt: 2.5, flexWrap: 'wrap', '@media print': { display: 'none' } }}>
            <Button variant="outlined" onClick={() => window.print()} sx={{ gap: 1, fontWeight: 700, color: accent, borderColor: getLimeAlpha(isDark, 0.3) }}>
              <PrintIcon sx={{ fontSize: 18 }} />
              {t('payments.print')}
            </Button>
            {actions}
          </Box>
        </Box>
      )}
    </Box>
  );
}
