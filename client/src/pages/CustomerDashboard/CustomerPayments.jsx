import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, useTheme } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import useSubscription from '../../hooks/useSubscription';
import { getAccentColor } from '../../theme/glowStripe';
import { formatDate } from '../../utils/formatDate';
import PackageOffers from '../../components/customer-dashboard/PackageOffers';
import PaymentsTable from '../../components/payments/PaymentsTable';
import SectionLabel from '../../components/ui/SectionLabel';
import usePaymentsStore from '../../store/customer/payments/paymentsStore';

/** The client's subscription: until when, how to renew, and what was paid. */
export default function CustomerPayments() {
  const navigate = useNavigate();
  const { t, isRTL, lang } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRows] = useState(10);
  const { state, endsAt, packageTitle } = useSubscription();
  const { payments, total, isLoading, fetchPayments } = usePaymentsStore();

  // endsAt: when the coach activates while this page is open, the new payment appears too
  useEffect(() => {
    fetchPayments({ page: page + 1, limit: rowsPerPage });
  }, [page, rowsPerPage, endsAt]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      <Typography variant="h4" sx={{ fontWeight: 900 }}>{t('packages.page_title')}</Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1, mb: 4 }}>
        {state === 'active'
          ? `${packageTitle ? `${packageTitle} · ` : ''}${t('customer.subscription.until', { date: formatDate(endsAt, lang) })}`
          : t(`customer.subscription.state_${state ?? 'waiting'}`)}
      </Typography>

      <PackageOffers />

      <SectionLabel>{t('payments.history')}</SectionLabel>
      <PaymentsTable
        payments={payments}
        isLoading={isLoading}
        total={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => { setRows(parseInt(e.target.value, 10)); setPage(0); }}
        onRowClick={(id) => navigate(`/dashboard/payments/${id}`)}
        isDark={isDark}
        accent={getAccentColor(isDark)}
        isRTL={isRTL}
        lang={lang}
        t={t}
      />
    </Box>
  );
}
