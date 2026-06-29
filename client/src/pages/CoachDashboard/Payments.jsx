import { useEffect, useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  CheckCircleOutlined as CompletedIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor } from '../../theme/glowStripe';
import usePaymentsStore from '../../store/coach/payments/paymentsStore';
import PaymentsSummaryCards from '../../components/coach-dashboard/payments/PaymentsSummaryCards';
import PaymentsFilterChips  from '../../components/coach-dashboard/payments/PaymentsFilterChips';
import PaymentsTable        from '../../components/coach-dashboard/payments/PaymentsTable';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children }) => (
  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
    {children}
  </Typography>
);

export default function Payments() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage]       = useState(0);
  const [rowsPerPage, setRows] = useState(10);

  const { payments, totalRevenue, total, isLoading, fetchPayments } = usePaymentsStore();

  useEffect(() => {
    fetchPayments({ page: page + 1, limit: rowsPerPage, status: activeFilter });
  }, [page, rowsPerPage, activeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (f) => { setActiveFilter(f); setPage(0); };

  const summaryCards = [
    { icon: <MoneyIcon     sx={{ fontSize: 20 }} />, label: t('coach.payments.total_revenue'),    value: `$${totalRevenue.toFixed(2)}`,                              color: accent     },
    { icon: <CompletedIcon sx={{ fontSize: 20 }} />, label: t('coach.payments.status_completed'), value: payments.filter((p) => p.status === 'completed').length,    color: '#22c55e'  },
    { icon: <PendingIcon   sx={{ fontSize: 20 }} />, label: t('coach.payments.status_pending'),   value: payments.filter((p) => p.status === 'pending').length,      color: '#f59e0b'  },
    { icon: <MoneyIcon     sx={{ fontSize: 20 }} />, label: t('coach.payments.total_payments'),   value: total,                                                      color: '#3b82f6'  },
  ];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <SectionLabel>{t('coach.dashboard')}</SectionLabel>
        <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
          {t('sidebar.payments')}
        </Typography>
      </Box>

      <PaymentsSummaryCards cards={summaryCards} isLoading={isLoading} isDark={isDark} />

      <PaymentsFilterChips activeFilter={activeFilter} onFilterChange={handleFilterChange} accent={accent} t={t} />

      <PaymentsTable
        payments={payments}
        isLoading={isLoading}
        total={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => { setRows(parseInt(e.target.value, 10)); setPage(0); }}
        isDark={isDark}
        accent={accent}
        isRTL={isRTL}
        t={t}
      />
    </Box>
  );
}
