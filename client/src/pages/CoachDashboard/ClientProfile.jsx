import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Avatar, Chip, LinearProgress,
  Paper, Skeleton, IconButton, Tooltip, Divider,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  FitnessCenter as FitnessIcon,
  Restaurant as NutritionIcon,
  CheckCircle as CheckIcon,
  TrendingUp as TrendIcon,
  CalendarToday as CalendarIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  EmojiEvents as GoalIcon,
  Assignment as PlanIcon,
  AccessTime as ClockIcon,
  Payments as PaymentsIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';

import toast from 'react-hot-toast';
import { useConfirm } from '../../context/ConfirmDialogContext';
import { formatDate } from '../../utils/formatDate';
import { whatsappLink } from '../../utils/whatsapp';
import { endSubscriptionService } from '../../services/coachPayments.service';
import ActivateDialog from '../../components/coach-dashboard/clients/ActivateDialog';
import ClientPayments from '../../components/coach-dashboard/clients/ClientPayments';
import ClientStatusChip from '../../components/coach-dashboard/clients/ClientStatusChip';
import SectionLabel from '../../components/ui/SectionLabel';
import useClientsStore from '../../store/coach/clients/clientsStore';
import useCheckinsStore from '../../store/coach/checkins/checkinsStore';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';

const StatCard = ({ label, value, sub, color, isDark }) => (
  <Box sx={{
    ...getGlowStripe(isDark),
    p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
    bgcolor: 'background.paper', transition: 'border-color 0.2s',
    '&:hover': { borderColor: color ? `${color}40` : getLimeAlpha(isDark, 0.2) },
  }}>
    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
      {label}
    </Typography>
    <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1, color: color || 'text.primary' }}>
      {value}
    </Typography>
    {sub && (
      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', mt: 0.5, display: 'block' }}>
        {sub}
      </Typography>
    )}
  </Box>
);

const SectionCard = ({ icon, iconColor, title, action, children, isDark }) => (
  <Paper sx={{ ...getGlowStripe(isDark), borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'none', overflow: 'hidden' }}>
    <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {icon && <Box sx={{ color: iconColor || getAccentColor(isDark) }}>{icon}</Box>}
        <SectionLabel sx={{ mb: 0 }}>{title}</SectionLabel>
      </Box>
      {action}
    </Box>
    <Box sx={{ p: 2.5 }}>
      {children}
    </Box>
  </Paper>
);

const EmptyState = ({ label }) => (
  <Box sx={{ py: 3, textAlign: 'center' }}>
    <Typography variant="caption" sx={{ color: 'text.disabled', letterSpacing: 1, fontSize: '0.7rem' }}>
      {label}
    </Typography>
  </Box>
);

const ClientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t, isRTL, lang } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  // ── clients store ──
  const selectedClient = useClientsStore((s) => s.selectedClient);
  const isLoadingClients = useClientsStore((s) => s.isLoadingDetails);
  const fetchClientDetails = useClientsStore((s) => s.fetchClientDetails);
  const clearSelectedClient = useClientsStore((s) => s.clearSelectedClient);
  const setClientBlocked = useClientsStore((s) => s.setClientBlocked);
  const setSubscription = useClientsStore((s) => s.setSubscription);
  const confirm = useConfirm();
  const [isActivating, setIsActivating] = useState(false);
  const clientProgress = useClientsStore((s) => s.clientProgress);
  const fetchClientProgress = useClientsStore((s) => s.fetchClientProgress);

  // ── checkins / adherence ──
  const scores = useCheckinsStore((s) => s.scores);
  const fetchScores = useCheckinsStore((s) => s.fetchScores);

  // ── workouts ──
  const workoutLogs = useWorkoutsStore((s) => s.workoutLogs);
  const workoutPlans = useWorkoutsStore((s) => s.workoutPlans);
  const isLoadingWorkoutLogs = useWorkoutsStore((s) => s.isLoadingLogs);
  const isLoadingWorkoutPlans = useWorkoutsStore((s) => s.isLoadingPlans);
  const fetchWorkoutLogs = useWorkoutsStore((s) => s.fetchWorkoutLogs);
  const fetchWorkoutPlans = useWorkoutsStore((s) => s.fetchWorkoutPlans);

  // ── nutrition ──
  const nutritionLogs = useNutritionStore((s) => s.nutritionLogs);
  const nutritionPlans = useNutritionStore((s) => s.nutritionPlans);
  const isLoadingNutritionLogs = useNutritionStore((s) => s.isLoadingLogs);
  const isLoadingNutritionPlans = useNutritionStore((s) => s.isLoadingPlans);
  const fetchNutritionLogs = useNutritionStore((s) => s.fetchNutritionLogs);
  const fetchNutritionPlans = useNutritionStore((s) => s.fetchNutritionPlans);

  useEffect(() => {
    if (!id) return;
    fetchClientDetails(id);
    fetchScores(id);
    fetchClientProgress(id, 'weekly');
    fetchWorkoutLogs({ userId: id, page: 1, limit: 10 });
    fetchWorkoutPlans({ userId: id, page: 1, limit: 10 });
    fetchNutritionLogs({ userId: id, page: 1, limit: 5 });
    fetchNutritionPlans({ userId: id, page: 1, limit: 10 });
    return clearSelectedClient; // other pages must not pick up this client
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const client = selectedClient?._id === id ? selectedClient : null;
  const clientName = client?.profile?.fullName || client?.username || '';

  const handleBlock = async () => {
    const action = client.isRestricted ? 'unblock' : 'block';
    const agreed = await confirm({
      type: client.isRestricted ? 'info' : 'danger',
      title: t(`coach.clients.${action}_title`),
      message: t(`coach.clients.${action}_text`, { name: clientName }),
      confirmText: t(`coach.clients.${action}`),
      cancelText: t('customer.profile.cancel'),
    });
    if (!agreed) return;
    try {
      await setClientBlocked(id, action === 'block');
      toast.success(t(`coach.clients.${action}_done`));
    } catch {
      toast.error(t('coach.clients.block_failed'));
    }
  };

  const handleEnd = async () => {
    const agreed = await confirm({
      type: 'danger',
      title: t('activate.end_title'),
      message: t('activate.end_text', { name: clientName }),
      confirmText: t('activate.end'),
      cancelText: t('customer.profile.cancel'),
    });
    if (!agreed) return;
    try {
      const res = await endSubscriptionService(id);
      setSubscription(res.data.data.subscription);
      toast.success(t('activate.end_done'));
    } catch {
      toast.error(t('coach.clients.block_failed'));
    }
  };
  const isActive = client?.subscription?.state === 'active';
  const whatsapp = whatsappLink(client?.profile?.phoneNumber);

  const latestScore = scores?.[0];
  const latestProgress = clientProgress?.at(-1);
  const prevProgress = clientProgress?.at(-2);

  // ── stats ──
  const stats = [
    {
      label: 'Workout Sessions',
      value: workoutLogs.length > 0 ? workoutLogs.length : '—',
      sub: 'Total logged',
      color: accent,
    },
    {
      label: 'Workout Adherence',
      value: latestScore?.workoutAdherence != null ? `${latestScore.workoutAdherence}%` : '—',
      sub: 'Latest score',
    },
    {
      label: 'Nutrition Adherence',
      value: latestScore?.nutritionAdherence != null ? `${latestScore.nutritionAdherence}%` : '—',
      sub: 'Latest score',
      color: '#3b82f6',
    },
    {
      label: 'Avg Weight',
      value: latestProgress?.avgWeight != null ? `${latestProgress.avgWeight} kg` : '—',
      sub: 'Latest week',
      color: '#f59e0b',
    },
  ];

  // ── goals ──
  const primaryGoal = client?.profile?.fitnessGoal || client?.profile?.goals;
  const goalTags = Array.isArray(client?.profile?.goals)
    ? client.profile.goals
    : primaryGoal ? [primaryGoal] : [];

  const bodyStats = [
    { label: 'Height', value: client?.profile?.height ? `${client.profile.height} cm` : '—' },
    { label: 'Weight', value: client?.profile?.weight ? `${client.profile.weight} kg` : '—' },
    { label: 'Age', value: client?.profile?.age ?? (client?.profile?.dateOfBirth ? `${new Date().getFullYear() - new Date(client.profile.dateOfBirth).getFullYear()} yrs` : '—') },
    { label: 'Activity Level', value: client?.profile?.activityLevel || '—' },
  ];

  // ── macros helper ──
  const getMacros = (log) => ({
    calories: log?.totalDailyCalories ?? 0,
    protein: log?.meals?.reduce((s, m) => s + (m.protein || 0), 0) ?? 0,
    carbs: log?.meals?.reduce((s, m) => s + (m.carbs || 0), 0) ?? 0,
    fat: log?.meals?.reduce((s, m) => s + (m.fat || 0), 0) ?? 0,
  });

  const iconBtnSx = {
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 1.5, color: 'text.secondary', transition: 'all 0.2s',
    '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
  };

  const navBtn = (label, to, state) => (
    <Button
      size="small"
      onClick={() => navigate(to, state ? { state } : undefined)}
      sx={{
        fontWeight: 800, letterSpacing: 1.5, fontSize: '0.62rem',
        color: accent, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5,
        '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) },
      }}
    >
      {label}
    </Button>
  );

  return (
    <Box>
      {/* ── Back button ── */}
      <Button
        startIcon={isRTL ? null : <BackIcon sx={{ fontSize: 16 }} />}
        endIcon={isRTL ? <BackIcon sx={{ fontSize: 16, transform: 'scaleX(-1)' }} /> : null}
        onClick={() => navigate('/coach/dashboard/clients')}
        sx={{
          mb: 3, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.68rem',
          color: 'text.disabled', p: 0,
          '&:hover': { color: accent, bgcolor: 'transparent' },
        }}
      >
        BACK TO CLIENTS
      </Button>

      {/* ── Profile Header ── */}
      <Paper sx={{ ...getGlowStripe(isDark), p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', mb: 3, boxShadow: 'none' }}>
        {isLoadingClients ? (
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
            <Skeleton variant="circular" width={80} height={80} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="30%" height={32} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
              <Skeleton variant="text" width="50%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Avatar sx={{
                width: 80, height: 80,
                bgcolor: getLimeAlpha(isDark, 0.12), color: accent,
                fontSize: '1.8rem', fontWeight: 900, border: `2px solid ${getLimeAlpha(isDark, 0.25)}`,
                boxShadow: `0 0 24px ${getLimeAlpha(isDark, 0.15)}`,
              }}>
                {(client?.profile?.fullName || client?.username || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 0.5 }}>
                  <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
                    {client?.profile?.fullName || client?.username || 'Client Profile'}
                  </Typography>
                  {client && <ClientStatusChip client={client} />}
                </Box>
                <Box sx={{ display: 'flex', gap: 2.5, mt: 1, flexWrap: 'wrap' }}>
                  {client?.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <EmailIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>
                        {client.email}
                      </Typography>
                    </Box>
                  )}
                  {client?.profile?.phoneNumber && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PhoneIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>
                        {client.profile.phoneNumber}
                      </Typography>
                    </Box>
                  )}
                  {client?.subscription?.endsAt && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <ClockIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>
                        {t(`coach.clients.${client.subscription.state === 'active' ? 'ends_on' : 'ended_on'}`, { date: formatDate(client.subscription.endsAt, lang) })}
                      </Typography>
                    </Box>
                  )}
                  {client?.createdAt && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>
                        Joined {new Date(client.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {client && (
                <Button variant="contained" onClick={() => setIsActivating(true)} sx={{ fontWeight: 900, fontSize: '0.72rem', borderRadius: 1.5 }}>
                  {t(client.subscription?.state === 'waiting' ? 'activate.confirm' : 'activate.confirm_renew')}
                </Button>
              )}
              {whatsapp && (
                <Button
                  component="a" href={whatsapp} target="_blank" rel="noopener noreferrer" variant="outlined"
                  sx={{ gap: 0.7, fontWeight: 800, fontSize: '0.72rem', borderRadius: 1.5 }}
                >
                  <WhatsAppIcon sx={{ fontSize: 16 }} /> WhatsApp
                </Button>
              )}
              {isActive && (
                <Button variant="outlined" color="error" onClick={handleEnd} sx={{ fontWeight: 800, fontSize: '0.72rem', borderRadius: 1.5 }}>
                  {t('activate.end')}
                </Button>
              )}
              {client && (
                <Button
                  variant="outlined"
                  color={client.isRestricted ? 'primary' : 'error'}
                  onClick={handleBlock}
                  sx={{ fontWeight: 800, fontSize: '0.72rem', borderRadius: 1.5 }}
                >
                  {t(`coach.clients.${client.isRestricted ? 'unblock' : 'block'}`)}
                </Button>
              )}
              <Button
                variant="outlined"
                startIcon={<CheckIcon />}
                onClick={() => navigate('/coach/dashboard/check-ins')}
                sx={{
                  fontWeight: 800, fontSize: '0.72rem', borderRadius: 1.5,
                }}
              >
                CHECK-INS
              </Button>
            </Box>
          </Box>
        )}
      </Paper>

      {/* ── Stats Row ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', md: 'repeat(4,1fr)' }, gap: 2, mb: 3 }}>
        {isLoadingClients || isLoadingWorkoutLogs
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={90} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)
          : stats.map((stat, i) => <StatCard key={i} {...stat} isDark={isDark} />)
        }
      </Box>

      {/* ── Goals & Body Stats ── */}
      <Paper sx={{ ...getGlowStripe(isDark), p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'none', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <GoalIcon sx={{ fontSize: 18, color: accent }} />
          <SectionLabel sx={{ mb: 0 }}>Goals & Profile</SectionLabel>
        </Box>
        {isLoadingClients ? (
          <Box sx={{ display: 'flex', gap: 2 }}>
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={60} width="25%" sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            {/* Primary goal */}
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 1 }}>
                Fitness Goal
              </Typography>
              {goalTags.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {goalTags.map((g, i) => (
                    <Chip
                      key={i}
                      label={g}
                      sx={{
                        fontWeight: 800, fontSize: '0.72rem', letterSpacing: 0.5,
                        bgcolor: getLimeAlpha(isDark, 0.08), color: accent,
                        border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5,
                      }}
                    />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                  No goal set
                </Typography>
              )}
            </Box>

            {/* Body stats */}
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.5 }}>
              {bodyStats.map((stat, i) => (
                <Box key={i} sx={{ p: 1.5, bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', mb: 0.5, fontSize: '0.58rem', letterSpacing: 1.5, textTransform: 'uppercase' }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, lineHeight: 1, fontSize: '0.8rem' }}>
                    {stat.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Adherence scores history */}
        {scores?.length > 1 && (
          <>
            <Divider sx={{ my: 2.5, borderColor: 'divider' }} />
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
              Adherence History
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 0.5 }}>
              {scores.slice(0, 8).map((s, i) => (
                <Box key={i} sx={{ minWidth: 120, p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', flexShrink: 0 }}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.58rem', display: 'block', mb: 1 }}>
                    {s.weekStartDate ? new Date(s.weekStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `Week ${i + 1}`}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>Workout</Typography>
                    <Typography variant="caption" sx={{ color: accent, fontWeight: 800, fontSize: '0.65rem' }}>{s.workoutAdherence ?? '—'}%</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>Nutrition</Typography>
                    <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800, fontSize: '0.65rem' }}>{s.nutritionAdherence ?? '—'}%</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </>
        )}
      </Paper>

      {/* ── Payments ── */}
      <Box sx={{ mb: 3 }}>
        <SectionCard isDark={isDark} icon={<PaymentsIcon sx={{ fontSize: 18 }} />} title={t('payments.history')}>
          <ClientPayments key={`${id}-${client?.subscription?.endsAt}`} clientId={id} />
        </SectionCard>
      </Box>

      {isActivating && client && (
        <ActivateDialog
          client={client}
          onClose={() => setIsActivating(false)}
          onDone={(subscription) => {
            setIsActivating(false);
            setSubscription(subscription);
            toast.success(t('activate.done'));
          }}
        />
      )}

      {/* ── Workout Logs + Progress ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 300px' }, gap: 3, mb: 3 }}>

        {/* Workout Logs */}
        <SectionCard
          isDark={isDark}
          icon={<FitnessIcon sx={{ fontSize: 18 }} />}
          title="Workout Logs"
          action={navBtn('ALL WORKOUTS', '/coach/dashboard/logs', { clientId: id, tab: 'workout' })}
        >
          {isLoadingWorkoutLogs
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05), mb: 1.5 }} />)
            : workoutLogs.length > 0
              ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {workoutLogs.map((log, i) => (
                    <Box key={log._id || i} sx={{
                      ...getGlowStripe(isDark),
                      p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                      bgcolor: 'background.default', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                    }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: accent, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.6rem', display: 'block' }}>
                          {log.date ? new Date(log.date).toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase() : '—'}
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.85rem', lineHeight: 1.3, mt: 0.3 }}>
                          {log.summary || log.workoutName || 'Workout Session'}
                        </Typography>
                        {log.exercises?.length > 0 && (
                          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem' }}>
                            {log.exercises.length} exercise{log.exercises.length > 1 ? 's' : ''}
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                        <Chip
                          label={log.status || 'logged'}
                          size="small"
                          sx={{
                            height: 18, fontSize: '0.58rem', fontWeight: 800, letterSpacing: 0.8, borderRadius: 1,
                            bgcolor: log.status === 'reviewed' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                            color: log.status === 'reviewed' ? accent : 'text.disabled',
                          }}
                        />
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>
                          {log.date ? new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )
              : <EmptyState label="No workout logs found" />
          }
        </SectionCard>

        {/* Progress */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper sx={{
            ...getGlowStripe(isDark),
            p: 2.5, borderRadius: 3,
            bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
            border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
            boxShadow: 'none',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <TrendIcon sx={{ fontSize: 18, color: accent }} />
              <SectionLabel sx={{ mb: 0, color: accent }}>Progress</SectionLabel>
            </Box>
            {clientProgress?.length > 0
              ? [
                  {
                    label: 'Avg Weight',
                    value: latestProgress?.avgWeight != null ? `${latestProgress.avgWeight} kg` : '—',
                    change: latestProgress?.avgWeight != null && prevProgress?.avgWeight != null
                      ? `${(latestProgress.avgWeight - prevProgress.avgWeight) >= 0 ? '+' : ''}${(latestProgress.avgWeight - prevProgress.avgWeight).toFixed(1)} kg`
                      : null,
                    positive: latestProgress?.avgWeight != null && prevProgress?.avgWeight != null
                      ? latestProgress.avgWeight <= prevProgress.avgWeight
                      : true,
                  },
                  {
                    label: 'Avg Calories',
                    value: latestProgress?.avgCalories != null ? `${Math.round(latestProgress.avgCalories)} kcal` : '—',
                    change: latestProgress?.avgCalories != null && prevProgress?.avgCalories != null
                      ? `${(latestProgress.avgCalories - prevProgress.avgCalories) >= 0 ? '+' : ''}${Math.round(latestProgress.avgCalories - prevProgress.avgCalories)} kcal`
                      : null,
                    positive: true,
                  },
                ].map((item, i) => (
                  <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.2, borderBottom: i === 0 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 700 }}>
                      {item.label}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 900, fontSize: '0.8rem' }}>
                        {item.value}
                      </Typography>
                      {item.change && (
                        <Typography variant="caption" sx={{ color: item.positive ? accent : '#ef4444', fontWeight: 800, fontSize: '0.65rem' }}>
                          {item.change}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))
              : (
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', letterSpacing: 1 }}>
                  No progress data yet
                </Typography>
              )
            }

            {/* weekly weight trend */}
            {clientProgress?.length > 1 && (
              <>
                <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.07)' }} />
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'rgba(255,255,255,0.4)', letterSpacing: 1.5, fontSize: '0.6rem', display: 'block', mb: 1.5 }}>
                  WEIGHT TREND
                </Typography>
                {clientProgress.slice(-6).map((p, i) => (
                  <Box key={i} sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.6rem' }}>
                        {p.weekLabel || `Wk ${i + 1}`}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'white', fontWeight: 800, fontSize: '0.62rem' }}>
                        {p.avgWeight ? `${p.avgWeight} kg` : '—'}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={p.avgWeight ? Math.min(100, Math.round((p.avgWeight / 120) * 100)) : 0}
                      sx={{ height: 3, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.06)', '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 2 } }}
                    />
                  </Box>
                ))}
              </>
            )}
          </Paper>
        </Box>
      </Box>

      {/* ── Plans ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 3 }}>

        {/* Workout Plans */}
        <SectionCard
          isDark={isDark}
          icon={<PlanIcon sx={{ fontSize: 18 }} />}
          title="Workout Plans"
          action={navBtn('MANAGE', '/coach/dashboard/workouts')}
        >
          {isLoadingWorkoutPlans
            ? [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05), mb: 1 }} />)
            : workoutPlans.length > 0
              ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {workoutPlans.map((plan, i) => (
                    <Box key={plan._id || i} sx={{
                      p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                      bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                    }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.82rem', lineHeight: 1.2 }}>
                            {plan.name || plan.title || 'Unnamed Plan'}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5 }}>
                            {plan.durationWeeks && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', display: 'flex', alignItems: 'center', gap: 0.4 }}>
                                <ClockIcon sx={{ fontSize: 11 }} /> {plan.durationWeeks}w
                              </Typography>
                            )}
                            {plan.days?.length > 0 && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem' }}>
                                {plan.days.length} day{plan.days.length > 1 ? 's' : ''}
                              </Typography>
                            )}
                            {plan.exercises?.length > 0 && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem' }}>
                                {plan.exercises.length} exercises
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Chip
                          label={(plan.status || 'active').toUpperCase()}
                          size="small"
                          sx={{
                            height: 18, fontSize: '0.58rem', fontWeight: 800, letterSpacing: 0.8, borderRadius: 1,
                            bgcolor: plan.status === 'active' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                            color: plan.status === 'active' ? accent : 'text.disabled',
                          }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
              )
              : <EmptyState label="No workout plans assigned" />
          }
        </SectionCard>

        {/* Nutrition Plans */}
        <SectionCard
          isDark={isDark}
          icon={<NutritionIcon sx={{ fontSize: 18 }} />}
          iconColor="#f59e0b"
          title="Nutrition Plans"
          action={navBtn('MANAGE', '/coach/dashboard/nutrition')}
        >
          {isLoadingNutritionPlans
            ? [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05), mb: 1 }} />)
            : nutritionPlans.length > 0
              ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {nutritionPlans.map((plan, i) => (
                    <Box key={plan._id || i} sx={{
                      p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                      bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: 'rgba(245,158,11,0.2)' },
                    }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.82rem', lineHeight: 1.2 }}>
                            {plan.name || plan.title || 'Unnamed Plan'}
                          </Typography>
                          {plan.targetCalories && (
                            <Typography variant="caption" sx={{ color: '#f59e0b', fontWeight: 800, fontSize: '0.65rem' }}>
                              {plan.targetCalories.toLocaleString()} kcal target
                            </Typography>
                          )}
                          <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5 }}>
                            {[
                              { label: 'P', value: plan.targetProtein, color: '#3b82f6' },
                              { label: 'C', value: plan.targetCarbs, color: '#f59e0b' },
                              { label: 'F', value: plan.targetFat, color: '#a855f7' },
                            ].filter((m) => m.value).map((m, j) => (
                              <Typography key={j} variant="caption" sx={{ color: m.color, fontSize: '0.6rem', fontWeight: 700 }}>
                                {m.label}: {m.value}g
                              </Typography>
                            ))}
                          </Box>
                        </Box>
                        <Chip
                          label={(plan.status || 'active').toUpperCase()}
                          size="small"
                          sx={{
                            height: 18, fontSize: '0.58rem', fontWeight: 800, letterSpacing: 0.8, borderRadius: 1,
                            bgcolor: plan.status === 'active' ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.05)',
                            color: plan.status === 'active' ? '#f59e0b' : 'text.disabled',
                          }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
              )
              : <EmptyState label="No nutrition plans assigned" />
          }
        </SectionCard>
      </Box>

      {/* ── Nutrition Logs ── */}
      <SectionCard
        isDark={isDark}
        icon={<NutritionIcon sx={{ fontSize: 18 }} />}
        iconColor="#f59e0b"
        title="Nutrition Logs"
        action={navBtn('ALL LOGS', '/coach/dashboard/logs', { clientId: id, tab: 'nutrition' })}
      >
        {isLoadingNutritionLogs
          ? [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={72} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05), mb: 1.5 }} />)
          : nutritionLogs.length > 0
            ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {nutritionLogs.map((log, i) => {
                  const m = getMacros(log);
                  return (
                    <Box key={log._id || i} sx={{
                      p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                      bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: 'rgba(245,158,11,0.2)' },
                    }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.68rem', letterSpacing: 0.5 }}>
                          {log.date ? new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Log Entry'}
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 900, color: '#f59e0b', fontSize: '0.75rem' }}>
                          {m.calories > 0 ? `${m.calories.toLocaleString()} kcal` : '—'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
                        {[
                          { label: 'Protein', value: m.protein, unit: 'g', color: '#3b82f6', max: 220 },
                          { label: 'Carbs', value: m.carbs, unit: 'g', color: '#f59e0b', max: 310 },
                          { label: 'Fats', value: m.fat, unit: 'g', color: '#a855f7', max: 80 },
                        ].map((macro, j) => (
                          <Box key={j}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>{macro.label}</Typography>
                              <Typography variant="caption" sx={{ fontWeight: 800, color: macro.color, fontSize: '0.62rem' }}>
                                {macro.value > 0 ? `${macro.value}${macro.unit}` : '—'}
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={macro.value > 0 ? Math.min(100, Math.round((macro.value / macro.max) * 100)) : 0}
                              sx={{ height: 3, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: macro.color, borderRadius: 2 } }}
                            />
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            )
            : <EmptyState label="No nutrition logs found" />
        }
      </SectionCard>
    </Box>
  );
};

export default ClientProfile;
