import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { useLanguage } from '../../../context/LanguageContext';
import { fetchCoachPaymentsService } from '../../../services/coachPayments.service';
import { formatDate } from '../../../utils/formatDate';
import { formatMoney } from '../../../utils/formatMoney';

/** The latest payments of one client. Give it a new `key` to load them again. */
export default function ClientPayments({ clientId }) {
  const { t, lang } = useLanguage();
  const [payments, setPayments] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchCoachPaymentsService({ clientId, limit: 6 })
      .then((res) => { if (!cancelled) setPayments(res.data.data.docs); })
      .catch(() => { if (!cancelled) setPayments([]); });
    return () => { cancelled = true; };
  }, [clientId]);

  if (!payments) return null;
  if (payments.length === 0) return <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{t('payments.empty')}</Typography>;

  return payments.map((p) => (
    <Box
      key={p._id} component={Link} to={`/coach/dashboard/payments/${p._id}`}
      sx={{
        display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.2, color: 'text.primary', textDecoration: 'none',
        borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { border: 0 }, '&:hover': { color: 'primary.main' },
      }}
    >
      <Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
        {p.packageTitle}{p.status === 'voided' && ` · ${t('payments.status_voided')}`}
      </Typography>
      <Typography sx={{ fontSize: '0.85rem', textDecoration: p.status === 'voided' ? 'line-through' : 'none' }}>
        {formatMoney(p.amount, lang, p.currency)} · {formatDate(p.createdAt, lang)}
      </Typography>
    </Box>
  ));
}
