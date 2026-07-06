import { useEffect, useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  CheckCircleOutlined as CompletedIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import usePaymentsStore from '../../store/customer/payments/paymentsStore';
import PaymentsSummaryCards from '../../components/coach-dashboard/payments/PaymentsSummaryCards';
import PaymentsFilterChips  from '../../components/customer-dashboard/payments/PaymentsFilterChips';
import PaymentsTable        from '../../components/customer-dashboard/payments/PaymentsTable';
import { useNavigate } from 'react-router-dom';

export default function CustomerPayments() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage]       = useState(0);
  const [rowsPerPage, setRows] = useState(10);

  const { payments, totalSpent, total, isLoading, fetchPayments } = usePaymentsStore();

  useEffect(() => {
    fetchPayments({ page: page + 1, limit: rowsPerPage, status: activeFilter });
  }, [page, rowsPerPage, activeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (f) => { setActiveFilter(f); setPage(0); };

  const summaryCards = [
    { icon: <MoneyIcon     sx={{ fontSize: 20 }} />, label: t('customer.payments.total_spent'),       value: `$${totalSpent.toFixed(2)}`,                                color: accent     },
    { icon: <CompletedIcon sx={{ fontSize: 20 }} />, label: t('customer.payments.status_completed'), value: payments.filter((p) => p.status === 'completed').length,    color: '#22c55e'  },
    { icon: <PendingIcon   sx={{ fontSize: 20 }} />, label: t('customer.payments.status_pending'),   value: payments.filter((p) => p.status === 'pending').length,      color: '#f59e0b'  },
    { icon: <MoneyIcon     sx={{ fontSize: 20 }} />, label: t('customer.payments.total_payments'),   value: total,                                                      color: '#3b82f6'  },
  ];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <SectionLabel>My Dashboard</SectionLabel>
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
        onRowClick={(id) => navigate(`/dashboard/payments/${id}`)}
      />
    </Box>
  );
}
