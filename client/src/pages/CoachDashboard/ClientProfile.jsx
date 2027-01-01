import { useEffect, useState } from 'react';
import { Box, Typography, Button, Avatar, Chip, Paper, Skeleton } from '@mui/material';
import {
  ArrowBack as BackIcon,
  Restaurant as NutritionIcon,
  CheckCircle as CheckIcon,
  CalendarToday as CalendarIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  EmojiEvents as GoalIcon,
  Assignment as PlanIcon,
  AccessTime as ClockIcon,
  Payments as PaymentsIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';

import toast from 'react-hot-toast';
import { useConfirm } from '../../context/ConfirmDialogContext';
import { formatDate } from '../../utils/formatDate';
import { whatsappLink } from '../../utils/whatsapp';
import { endSubscriptionService } from '../../services/coachPayments.service';
import EraseDialog from '../../components/coach-dashboard/clients/EraseDialog';
import ActivateDialog from '../../components/coach-dashboard/clients/ActivateDialog';
import ClientProgress from '../../components/progress/ClientProgress';
import ClientPayments from '../../components/coach-dashboard/clients/ClientPayments';
import PlanList from '../../components/plans/PlanList';
import ClientStatusChip from '../../components/coach-dashboard/clients/ClientStatusChip';
import SectionLabel from '../../components/ui/SectionLabel';
import useClientsStore from '../../store/coach/clients/clientsStore';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';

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

const ClientProfile = () => {
  const { id } = useParams();
  const { search } = useLocation(); // the chosen days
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
  const [isErasing, setIsErasing] = useState(false);

  // ── workouts ──
  const workoutPlans = useWorkoutsStore((s) => s.workoutPlans);
  const isLoadingWorkoutPlans = useWorkoutsStore((s) => s.isLoadingPlans);
  const fetchWorkoutPlans = useWorkoutsStore((s) => s.fetchWorkoutPlans);

  // ── nutrition ──
  const nutritionPlans = useNutritionStore((s) => s.nutritionPlans);
  const isLoadingNutritionPlans = useNutritionStore((s) => s.isLoadingPlans);
  const fetchNutritionPlans = useNutritionStore((s) => s.fetchNutritionPlans);

  useEffect(() => {
    if (!id) return;
    fetchClientDetails(id);
    fetchWorkoutPlans({ userId: id, page: 1, limit: 10 });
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
                onClick={() => navigate(`/coach/dashboard/check-ins/${id}${search}`)}
                sx={{
                  fontWeight: 800, fontSize: '0.72rem', borderRadius: 1.5,
                }}
              >
                {t('progress.check_ins')}
              </Button>
            </Box>
          </Box>
        )}
      </Paper>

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

      </Paper>

      {isErasing && (
        <EraseDialog
          client={client}
          onClose={() => setIsErasing(false)}
          onDone={() => { toast.success(t('erase.done')); navigate('/coach/dashboard/clients', { replace: true }); }}
        />
      )}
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

      <ClientProgress key={id} clientId={id} />

      {/* ── Plans ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 3 }}>

        <SectionCard
          isDark={isDark}
          icon={<PlanIcon sx={{ fontSize: 18 }} />}
          title={t('plans.page_workout')}
          action={navBtn(t('plans.open_editor'), `/coach/dashboard/workouts?client=${id}`)}
        >
          {isLoadingWorkoutPlans
            ? <Skeleton variant="rounded" height={120} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            : <PlanList type="workout" plans={workoutPlans} />}
        </SectionCard>

        <SectionCard
          isDark={isDark}
          icon={<NutritionIcon sx={{ fontSize: 18 }} />}
          iconColor="#f59e0b"
          title={t('plans.page_nutrition')}
          action={navBtn(t('plans.open_editor'), `/coach/dashboard/nutrition?client=${id}`)}
        >
          {isLoadingNutritionPlans
            ? <Skeleton variant="rounded" height={120} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            : <PlanList type="nutrition" plans={nutritionPlans} />}
        </SectionCard>
      </Box>

      {/* ── Payments ── */}
      <Box sx={{ mb: 3 }}>
        <SectionCard isDark={isDark} icon={<PaymentsIcon sx={{ fontSize: 18 }} />} title={t('payments.history')}>
          <ClientPayments key={`${id}-${client?.subscription?.endsAt}`} clientId={id} />
        </SectionCard>
      </Box>
      {client && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button color="error" onClick={() => setIsErasing(true)} sx={{ fontWeight: 800, fontSize: '0.72rem' }}>{t('erase.button')}</Button>
        </Box>
      )}
    </Box>
  );
};

export default ClientProfile;
