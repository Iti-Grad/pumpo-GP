import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { useTheme } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import useCheckinsStore from '../../store/coach/checkins/checkinsStore';
import useClientsStore from '../../store/coach/clients/clientsStore';

import ClientSelector from '../../components/coach-dashboard/checkins/ClientSelector';
import WeeklyFeedback from '../../components/coach-dashboard/checkins/WeeklyFeedback';
import WeightChart from '../../components/coach-dashboard/checkins/WeightChart';
import ProgressPhotos from '../../components/coach-dashboard/checkins/ProgressPhotos';
import CoachFeedbackForm from '../../components/coach-dashboard/checkins/CoachFeedbackForm';
import EmptyState from '../../components/ui/EmptyState';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const CheckIns = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  // ── clients store ──
  const clients = useClientsStore((state) => state.clients);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const clientProgress = useClientsStore((state) => state.clientProgress);
  const fetchClientProgress = useClientsStore((state) => state.fetchClientProgress);

  // ── checkins store ──
  const clientLogs = useCheckinsStore((state) => state.clientLogs);
  const scores = useCheckinsStore((state) => state.scores);
  const checkIns = useCheckinsStore((state) => state.checkIns);
  const progressPhotos = useCheckinsStore((state) => state.progressPhotos);
  const isLoadingLogs = useCheckinsStore((state) => state.isLoadingLogs);
  const isLoadingCheckIns = useCheckinsStore((state) => state.isLoadingCheckIns);
  const fetchClientLogs = useCheckinsStore((state) => state.fetchClientLogs);
  const fetchScores = useCheckinsStore((state) => state.fetchScores);
  const fetchCheckIns = useCheckinsStore((state) => state.fetchCheckIns);
  const fetchProgressPhotos = useCheckinsStore((state) => state.fetchProgressPhotos);
  const submitAdherenceScore = useCheckinsStore((state) => state.submitAdherenceScore);
  const clearLogs = useCheckinsStore((state) => state.clearLogs);

  // ── resolve active client from URL ──
  const activeClient = clients.find((c) => c._id === clientId) ?? null;

  // ── form state ──
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // load clients on mount if empty
  useEffect(() => {
    if (clients.length === 0) {
      fetchClients({ page: 1, limit: 100 });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // auto-redirect to first client when no clientId in URL
  useEffect(() => {
    if (!clientId && clients.length > 0) {
      navigate(`/coach/dashboard/check-ins/${clients[0]._id}`, { replace: true });
    }
  }, [clientId, clients]); // eslint-disable-line react-hooks/exhaustive-deps

  // fetch all data when active client changes
  useEffect(() => {
    if (activeClient?._id) {
      clearLogs();
      fetchClientLogs(activeClient._id);
      fetchScores(activeClient._id);
      fetchClientProgress(activeClient._id, 'weekly');
      fetchCheckIns(activeClient._id);
      fetchProgressPhotos(activeClient._id);
      setFeedback('');
    }
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── derived data ──
  const latestCheckIn = checkIns?.[0];
  const latestScore = scores?.[0];
  const clientName = activeClient?.profile?.fullName || activeClient?.username || '—';

  // weight chart: prefer individual check-in weights, fall back to weekly progress
  const last7CheckIns = [...(checkIns || [])].slice(0, 7).reverse();
  const progressEntries = clientProgress || [];
  const last7Progress = progressEntries.slice(-7);

  const weightData = last7CheckIns.length > 0
    ? last7CheckIns.map((ci, i) => ({
        day: (ci.weekStartDate || ci.createdAt)
          ? new Date(ci.weekStartDate || ci.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : `W${i + 1}`,
        val: ci.weight || 0,
        active: i === last7CheckIns.length - 1,
      }))
    : last7Progress.length > 0
      ? last7Progress.map((p, i) => ({
          day: p.label?.split('-W')[1] ? `W${p.label.split('-W')[1]}` : p.label?.slice(-3) || `P${i + 1}`,
          val: p.avgWeight || 0,
          active: i === last7Progress.length - 1,
        }))
      : null;

  const latestWeight = weightData?.at(-1)?.val;
  const prevWeight = weightData?.at(-2)?.val;
  const weightTrend = latestWeight != null && prevWeight != null && prevWeight !== 0
    ? (latestWeight - prevWeight).toFixed(1)
    : null;

  const feedbackItems = [
    {
      label: t('coach.checkins.energy_question'),
      value: latestScore?.workoutAdherence != null ? `${latestScore.workoutAdherence}%` : '—',
      percent: latestScore?.workoutAdherence ?? 0,
    },
    {
      label: t('coach.checkins.nutrition_question'),
      value: latestScore?.nutritionAdherence != null ? `${latestScore.nutritionAdherence}%` : '—',
      percent: latestScore?.nutritionAdherence ?? 0,
    },
  ];

  // ── handlers ──
  const handleClientChange = (e) => {
    navigate(`/coach/dashboard/check-ins/${e.target.value}`);
  };

  const handleSendResponse = async () => {
    if (!feedback.trim() || !activeClient?._id) return;
    setIsSubmitting(true);
    try {
      await submitAdherenceScore({
        userId: activeClient._id,
        weekStartDate: new Date().toISOString(),
        aiFeedback: feedback,
        workoutAdherence: latestScore?.workoutAdherence || 0,
        nutritionAdherence: latestScore?.nutritionAdherence || 0,
      });
      setFeedback('');
      fetchScores(activeClient._id);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, gap: 2, flexWrap: 'wrap' }}>
        <ClientSelector
          clients={clients}
          isLoading={isLoadingClients}
          clientId={clientId}
          activeClient={activeClient}
          latestCheckIn={latestCheckIn}
          onClientChange={handleClientChange}
          isDark={isDark}
          accent={accent}
        />
      </Box>

      {/* no clients at all */}
      {!isLoadingClients && clients.length === 0 && (
        <EmptyState title={t('common.empty.no_clients')} subtitle={t('common.empty.no_clients_subtitle')} />
      )}

      {/* clients exist, but none selected yet */}
      {!activeClient && clients.length > 0 && (
        <Box sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.disabled', fontFamily: FONT }}>
            Select a client above to view their check-ins.
          </Typography>
        </Box>
      )}

      {activeClient && (
        <>
          {/* ── Main Grid ── */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '360px 1fr' }, gap: 3, mb: 3 }}>

            {/* Left column */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <WeeklyFeedback
                feedbackItems={feedbackItems}
                latestCheckIn={latestCheckIn}
                latestScore={latestScore}
                clientLogs={clientLogs}
                isLoading={isLoadingLogs}
                isLoadingCheckIns={isLoadingCheckIns}
                isDark={isDark}
                accent={accent}
              />
              <WeightChart
                weightData={weightData}
                weightTrend={weightTrend}
                fromCheckIns={last7CheckIns.length > 0}
                isLoading={isLoadingLogs || isLoadingCheckIns}
                isDark={isDark}
                accent={accent}
              />
            </Box>

            {/* Right column */}
            <ProgressPhotos
              progressPhotos={progressPhotos}
              clientName={clientName}
              isDark={isDark}
              accent={accent}
            />
          </Box>

          {/* ── Coach Feedback ── */}
          <CoachFeedbackForm
            clientName={clientName}
            feedback={feedback}
            onFeedbackChange={setFeedback}
            isSubmitting={isSubmitting}
            onSubmit={handleSendResponse}
            isDark={isDark}
            accent={accent}
          />
        </>
      )}
    </Box>
  );
};

export default CheckIns;
