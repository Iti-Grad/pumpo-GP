import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Box, Skeleton, Typography, useTheme } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor } from '../../theme/glowStripe';
import useDateRange from '../../hooks/useDateRange';
import useFetched from '../../hooks/useFetched';
import { fetchProgressService, sendFeedbackService } from '../../services/clientProgress.service';
import useClientsStore from '../../store/coach/clients/clientsStore';
import { dayOf, formatDay } from '../../utils/dateRange';

import ClientSelector from '../../components/coach-dashboard/checkins/ClientSelector';
import CoachFeedbackForm from '../../components/coach-dashboard/checkins/CoachFeedbackForm';
import { LoadError } from '../../components/progress/Card';
import DateRangeFilter from '../../components/progress/DateRangeFilter';
import PhotoHistory from '../../components/progress/PhotoHistory';
import ProgressCharts from '../../components/progress/ProgressCharts';
import ProgressStats from '../../components/progress/ProgressStats';
import RecordList from '../../components/progress/RecordList';
import EmptyState from '../../components/ui/EmptyState';

/** The check-ins, score, weight and photos of one client in the chosen days. */
function ClientCheckIns({ client }) {
  const { t, lang } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';
  const [range, setRange] = useDateRange();
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const days = `${range.from}|${range.to}`;
  const { data: progress, isLoading, failed, retry } = useFetched(days, () => fetchProgressService(client._id, range));
  const list = { clientId: client._id, range };

  const handleSend = async () => {
    setIsSubmitting(true);
    try {
      await sendFeedbackService(client._id, feedback.trim());
      setFeedback('');
      toast.success(t('progress.feedback_sent'));
    } catch {
      toast.error(t('progress.feedback_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DateRangeFilter range={range} onChange={setRange} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, mb: 3 }}>
        {failed && <LoadError onRetry={retry} />}
        {!progress && isLoading && <Skeleton variant="rounded" height={120} sx={{ borderRadius: 3 }} />}
        {progress && <ProgressStats progress={progress} isLoading={isLoading} />}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2, alignItems: 'start' }}>
          <RecordList key={`checkins|${days}`} {...list} title={t('progress.check_ins')} path="/checkin" limit={4} emptyText={t('progress.no_check_ins')}>
            {(checkIns) => checkIns.map((checkIn) => (
              <Box key={checkIn._id} sx={{ py: 1.2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.85rem' }}>{formatDay(dayOf(checkIn.createdAt), lang)}</Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                  {[t('progress.kg', { value: checkIn.weight }), t('progress.energy', { level: checkIn.energyLevel }), checkIn.mood].filter(Boolean).join(' · ')}
                </Typography>
                {checkIn.notes && <Typography dir="auto" sx={{ mt: 0.5, fontSize: '0.85rem' }}>{checkIn.notes}</Typography>}
              </Box>
            ))}
          </RecordList>
          {progress && <ProgressCharts progress={progress} isLoading={isLoading} only="weight" />}
        </Box>
        <PhotoHistory key={`photos|${days}`} {...list} />
      </Box>
      <CoachFeedbackForm
        clientName={client.profile?.fullName || client.username} feedback={feedback} onFeedbackChange={setFeedback}
        isSubmitting={isSubmitting} onSubmit={handleSend} isDark={isDark} accent={getAccentColor(isDark)}
      />
    </>
  );
}

const CheckIns = () => {
  const { clientId } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';

  const clients = useClientsStore((state) => state.clients);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const activeClient = clients.find((client) => client._id === clientId) ?? null;
  const open = (id, options) => navigate(`/coach/dashboard/check-ins/${id}${search}`, options); // keeps the chosen days

  useEffect(() => {
    fetchClients({ page: 1, limit: 100 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!clientId && clients.length > 0) open(clients[0]._id, { replace: true });
  }, [clientId, clients]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <ClientSelector
          clients={clients} isLoading={isLoadingClients} clientId={clientId} activeClient={activeClient}
          onClientChange={(event) => open(event.target.value)} isDark={isDark} accent={getAccentColor(isDark)}
        />
      </Box>
      {!isLoadingClients && clients.length === 0 && (
        <EmptyState title={t('common.empty.no_clients')} subtitle={t('common.empty.no_clients_subtitle')} />
      )}
      {activeClient && <ClientCheckIns key={activeClient._id} client={activeClient} />}
    </Box>
  );
};

export default CheckIns;
