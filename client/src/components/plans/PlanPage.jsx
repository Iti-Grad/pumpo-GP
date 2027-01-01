import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Skeleton, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import API from '../../services/api';
import EmptyState from '../ui/EmptyState';
import ClientPicker from './ClientPicker';

/** The frame of both plan editors: whose plan is it? The client is in the address, so a reload or a link keeps them. */
export default function PlanPage({ type, Editor }) {
  const { t, isRTL } = useLanguage();
  const [params, setParams] = useSearchParams();
  const clientId = params.get('client');
  const [client, setClient] = useState(null);

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelled = false;
    API.get(`/coach/customer-details/${clientId}`)
      .then((res) => { if (!cancelled) setClient(res.data.data); })
      .catch(() => { if (!cancelled) setParams({}, { replace: true }); });
    return () => { cancelled = true; };
  }, [clientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = clientId && client?._id === clientId ? client : null;

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>{t(`plans.page_${type}`)}</Typography>
        <ClientPicker value={current} onChange={(c) => { setClient(c); setParams({ client: c._id }); }} />
      </Box>
      {current
        ? <Editor key={current._id} client={current} />
        : clientId ? <Skeleton variant="rounded" height={320} /> : <EmptyState title={t('plans.choose_client')} subtitle={t('plans.choose_client_hint')} />}
    </Box>
  );
}
