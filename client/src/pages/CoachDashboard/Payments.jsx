import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, useTheme } from '@mui/material';
import {
  Payments as MoneyIcon,
  CalendarMonth as MonthIcon,
  ReceiptLong as ReceiptIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor } from '../../theme/glowStripe';
import { formatMoney } from '../../utils/formatMoney';

import SectionLabel from '../../components/ui/SectionLabel';
import usePaymentsStore from '../../store/coach/payments/paymentsStore';
import PaymentsSummaryCards from '../../components/payments/PaymentsSummaryCards';
import PaymentsFilterChips  from '../../components/payments/PaymentsFilterChips';
import PaymentsTable        from '../../components/payments/PaymentsTable';


export default function Payments() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { t, isRTL, lang } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage]       = useState(0);
  const [rowsPerPage, setRows] = useState(10);

  const { payments, totals, total, isLoading, fetchPayments } = usePaymentsStore();

  useEffect(() => {
    fetchPayments({ page: page + 1, limit: rowsPerPage, status: activeFilter });
  }, [page, rowsPerPage, activeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (f) => { setActiveFilter(f); setPage(0); };

  const summaryCards = [
    { icon: <MonthIcon   sx={{ fontSize: 20 }} />, label: t('payments.this_month'),     value: formatMoney(totals.receivedThisMonth, lang), color: accent },
    { icon: <MoneyIcon   sx={{ fontSize: 20 }} />, label: t('payments.total_received'), value: formatMoney(totals.received, lang), color: '#22c55e' },
    { icon: <ReceiptIcon sx={{ fontSize: 20 }} />, label: t('payments.count'),          value: totals.payments.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB'), color: '#3b82f6' },
  ];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <SectionLabel>{t('coach.dashboard')}</SectionLabel>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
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
        onRowClick={(id) => navigate(`/coach/dashboard/payments/${id}`)}
        showClient
        lang={lang}
        isDark={isDark}
        accent={accent}
        isRTL={isRTL}
        t={t}
      />
    </Box>
  );
}
