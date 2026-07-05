import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Avatar, Chip, LinearProgress,
  Paper, Skeleton, IconButton, Tooltip, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Select, FormControl, InputLabel,
  Switch, FormControlLabel,
} from '@mui/material';
import Alert from '@mui/material/Alert';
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
  Bolt as BoltIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import useClientsStore from '../../store/coach/clients/clientsStore';
import useCheckinsStore from '../../store/coach/checkins/checkinsStore';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';
import usePlansStore from '../../store/coach/plans/plansStore';
import useAdjustmentsStore from '../../store/coach/adjustments/adjustmentsStore';

const StatCard = ({ label, value, sub, color, isDark }) => (
  <Box sx={{
    ...getGlowStripe(isDark),
    p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
    bgcolor: 'background.paper', transition: 'border-color 0.2s',
    '&:hover': { borderColor: color ? `${color}40` : getLimeAlpha(isDark, 0.2) },
  }}>
    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
      {label}
    </Typography>
    <Typography variant="h5" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, color: color || 'text.primary' }}>
      {value}
    </Typography>
    {sub && (
      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT, mt: 0.5, display: 'block' }}>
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
    <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.7rem' }}>
      {label}
    </Typography>
  </Box>
);

const ClientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  // ── clients store ──
  const clients = useClientsStore((s) => s.clients);
  const isLoadingClients = useClientsStore((s) => s.isLoadingClients);
  const fetchClients = useClientsStore((s) => s.fetchClients);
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

  // ── macro plans ──
  const plans = usePlansStore((s) => s.plans);
  const isLoadingPlans = usePlansStore((s) => s.isLoadingPlans);
  const fetchPlans = usePlansStore((s) => s.fetchPlans);
  const createPlan = usePlansStore((s) => s.createPlan);
  const deletePlan = usePlansStore((s) => s.deletePlan);
  const plansError = usePlansStore((s) => s.error);
  const clearPlansError = usePlansStore((s) => s.clearError);

  // ── adjustments ──
  const proposals = useAdjustmentsStore((s) => s.proposals);
  const isLoadingProposals = useAdjustmentsStore((s) => s.isLoadingProposals);
  const isOperatingProposal = useAdjustmentsStore((s) => s.isOperating);
  const fetchProposals = useAdjustmentsStore((s) => s.fetchProposals);
  const generateProposal = useAdjustmentsStore((s) => s.generateProposal);
  const approveProposal = useAdjustmentsStore((s) => s.approveProposal);
  const rejectProposal = useAdjustmentsStore((s) => s.rejectProposal);
  const adjustmentsError = useAdjustmentsStore((s) => s.error);
  const clearAdjustmentsError = useAdjustmentsStore((s) => s.clearError);

  // ── local states for Macro Plan & AI Adjustments ──
  const [createPlanOpen, setCreatePlanOpen] = useState(false);
  const [createPlanForm, setCreatePlanForm] = useState({
    title: '', goal: '', plannedSessions: '',
    workoutPlanId: '', nutritionPlanId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
    isActive: true
  });
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [proposalNotes, setProposalNotes] = useState({});

  useEffect(() => {
    if (clients.length === 0) fetchClients({ page: 1, limit: 50 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!id) return;
    fetchScores(id);
    fetchClientProgress(id, 'weekly');
    fetchWorkoutLogs({ userId: id, page: 1, limit: 10 });
    fetchWorkoutPlans({ userId: id, page: 1, limit: 10 });
    fetchNutritionLogs({ userId: id, page: 1, limit: 5 });
    fetchNutritionPlans({ userId: id, page: 1, limit: 10 });
    fetchPlans(id);
    fetchProposals(id);
    clearPlansError();
    clearAdjustmentsError();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const client = clients.find((c) => c._id === id || c.id === id);
  const latestScore = scores?.[0];
  const latestProgress = clientProgress?.at(-1);
  const prevProgress = clientProgress?.at(-2);

  const handleOpenCreatePlan = () => {
    setCreatePlanForm({
      title: `${client?.profile?.fullName || client?.username || 'Client'}'s Macro Plan`,
      goal: '',
      plannedSessions: 12,
      workoutPlanId: workoutPlans[0]?._id || '',
      nutritionPlanId: nutritionPlans[0]?._id || '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
      isActive: true
    });
    clearPlansError();
    setCreatePlanOpen(true);
  };

  const handleCreatePlan = async () => {
    if (!createPlanForm.title.trim()) {
      toast.error('Title is required');
      return;
    }
    setIsSavingPlan(true);
    try {
      await createPlan({
        ...createPlanForm,
        customerId: id,
        plannedSessions: Number(createPlanForm.plannedSessions) || 0
      });
      toast.success('Macro Plan created successfully');
      setCreatePlanOpen(false);
      fetchPlans(id);
    } catch (err) {
      toast.error(err.message || 'Failed to create plan');
    } finally {
      setIsSavingPlan(false);
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this Macro Plan?')) return;
    try {
      await deletePlan(planId);
      toast.success('Macro Plan deleted successfully');
      fetchPlans(id);
    } catch (err) {
      toast.error(err.message || 'Failed to delete plan');
    }
  };

  const handleProposalAction = async (proposalId, action) => {
    const notes = proposalNotes[proposalId] || '';
    try {
      if (action === 'approve') {
        await approveProposal(proposalId, notes);
        toast.success('AI Proposal Approved successfully');
      } else {
        await rejectProposal(proposalId, notes);
        toast.success('AI Proposal Rejected successfully');
      }
      fetchProposals(id);
      fetchPlans(id);
    } catch (err) {
      toast.error(err.message || `Failed to ${action} proposal`);
    }
  };

  const handleGenerateProposal = async () => {
    try {
      toast.loading('Analyzing client data and generating proposal...', { id: 'ai-gen' });
      await generateProposal(id);
      toast.success('AI Proposal generated successfully', { id: 'ai-gen' });
      fetchProposals(id);
    } catch (err) {
      toast.error(err.message || 'Failed to generate AI proposal', { id: 'ai-gen' });
    }
  };

  const activePlan = plans?.find((p) => p.isActive) || plans?.[0] || null;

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
        fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.62rem',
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
          mb: 3, fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.68rem',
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
                fontSize: '1.8rem', fontWeight: 900, fontFamily: FONT,
                border: `2px solid ${getLimeAlpha(isDark, 0.25)}`,
                boxShadow: `0 0 24px ${getLimeAlpha(isDark, 0.15)}`,
              }}>
                {(client?.profile?.fullName || client?.username || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </Avatar>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
                    {client?.profile?.fullName || client?.username || 'Client Profile'}
                  </Typography>
                  <Chip
                    label={!client?.isRestricted ? 'ACTIVE' : 'INACTIVE'}
                    size="small"
                    sx={{
                      fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 1,
                      borderRadius: 1, height: 18,
                      bgcolor: !client?.isRestricted ? getLimeAlpha(isDark, 0.12) : 'rgba(255,255,255,0.05)',
                      color: !client?.isRestricted ? accent : 'text.disabled',
                    }}
                  />
                </Box>
                <Box sx={{ display: 'flex', gap: 2.5, mt: 1, flexWrap: 'wrap' }}>
                  {client?.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <EmailIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.68rem' }}>
                        {client.email}
                      </Typography>
                    </Box>
                  )}
                  {client?.profile?.phoneNumber && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PhoneIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.68rem' }}>
                        {client.profile.phoneNumber}
                      </Typography>
                    </Box>
                  )}
                  {client?.createdAt && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.68rem' }}>
                        Joined {new Date(client.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<CheckIcon />}
                onClick={() => navigate('/coach/dashboard/check-ins')}
                sx={{
                  bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
                  fontFamily: FONT, fontWeight: 900, letterSpacing: 1.5, fontSize: '0.72rem',
                  borderRadius: 1.5, boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.25)}`,
                  '&:hover': { bgcolor: accent, boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.4)}` },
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
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}>
                Fitness Goal
              </Typography>
              {goalTags.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {goalTags.map((g, i) => (
                    <Chip
                      key={i}
                      label={g}
                      sx={{
                        fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 0.5,
                        bgcolor: getLimeAlpha(isDark, 0.08), color: accent,
                        border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5,
                      }}
                    />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.disabled', fontFamily: FONT, fontStyle: 'italic' }}>
                  No goal set
                </Typography>
              )}
            </Box>

            {/* Body stats */}
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.5 }}>
              {bodyStats.map((stat, i) => (
                <Box key={i} sx={{ p: 1.5, bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', mb: 0.5, fontSize: '0.58rem', letterSpacing: 1.5, fontFamily: FONT, textTransform: 'uppercase' }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, fontSize: '0.8rem' }}>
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
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
              Adherence History
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 0.5 }}>
              {scores.slice(0, 8).map((s, i) => (
                <Box key={i} sx={{ minWidth: 120, p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', flexShrink: 0 }}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.58rem', fontFamily: FONT, display: 'block', mb: 1 }}>
                    {s.weekStartDate ? new Date(s.weekStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `Week ${i + 1}`}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>Workout</Typography>
                    <Typography variant="caption" sx={{ color: accent, fontWeight: 800, fontFamily: FONT, fontSize: '0.65rem' }}>{s.workoutAdherence ?? '—'}%</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>Nutrition</Typography>
                    <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800, fontFamily: FONT, fontSize: '0.65rem' }}>{s.nutritionAdherence ?? '—'}%</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </>
        )}
      </Paper>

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
                        <Typography variant="caption" sx={{ color: accent, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, display: 'block' }}>
                          {log.date ? new Date(log.date).toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase() : '—'}
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.85rem', lineHeight: 1.3, mt: 0.3 }}>
                          {log.summary || log.workoutName || 'Workout Session'}
                        </Typography>
                        {log.exercises?.length > 0 && (
                          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT }}>
                            {log.exercises.length} exercise{log.exercises.length > 1 ? 's' : ''}
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                        <Chip
                          label={log.status || 'logged'}
                          size="small"
                          sx={{
                            height: 18, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT,
                            letterSpacing: 0.8, borderRadius: 1,
                            bgcolor: log.status === 'reviewed' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                            color: log.status === 'reviewed' ? accent : 'text.disabled',
                          }}
                        />
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>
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
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontFamily: FONT, fontSize: '0.7rem', fontWeight: 700 }}>
                      {item.label}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'white', fontFamily: FONT, fontWeight: 900, fontSize: '0.8rem' }}>
                        {item.value}
                      </Typography>
                      {item.change && (
                        <Typography variant="caption" sx={{ color: item.positive ? accent : '#ef4444', fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem' }}>
                          {item.change}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))
              : (
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontFamily: FONT, letterSpacing: 1 }}>
                  No progress data yet
                </Typography>
              )
            }

            {/* weekly weight trend */}
            {clientProgress?.length > 1 && (
              <>
                <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.07)' }} />
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'rgba(255,255,255,0.4)', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, display: 'block', mb: 1.5 }}>
                  WEIGHT TREND
                </Typography>
                {clientProgress.slice(-6).map((p, i) => (
                  <Box key={i} sx={{ mb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontFamily: FONT, fontSize: '0.6rem' }}>
                        {p.weekLabel || `Wk ${i + 1}`}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'white', fontFamily: FONT, fontWeight: 800, fontSize: '0.62rem' }}>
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

      {/* ── Active Macro Program ── */}
      <Box sx={{ mb: 3 }}>
        {plansError && (
          <Alert severity="error" sx={{ mb: 2, fontFamily: FONT }} onClose={clearPlansError}>
            {plansError}
          </Alert>
        )}
        <SectionCard
          isDark={isDark}
          icon={<PlanIcon sx={{ fontSize: 18 }} />}
          title="Active Macro Program"
          action={
            !activePlan && (
              <Button
                size="small"
                onClick={handleOpenCreatePlan}
                sx={{
                  fontFamily: FONT, fontWeight: 900, fontSize: '0.7rem',
                  letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
                  borderRadius: 1.5, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 }
                }}
              >
                CREATE MACRO PLAN
              </Button>
            )
          }
        >
          {isLoadingPlans ? (
            <Skeleton variant="rounded" height={80} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
          ) : activePlan ? (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', color: 'text.primary', textTransform: 'uppercase' }}>
                  {activePlan.title}
                </Typography>
                {activePlan.goal && (
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>
                    Goal: {activePlan.goal}
                  </Typography>
                )}
                <Box sx={{ display: 'flex', gap: 3, mt: 1.5, flexWrap: 'wrap' }}>
                  {activePlan.plannedSessions && (
                    <Box>
                      <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase' }}>Planned Sessions</Typography>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.85rem' }}>{activePlan.plannedSessions}</Typography>
                    </Box>
                  )}
                  {activePlan.startDate && (
                    <Box>
                      <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase' }}>Start Date</Typography>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.85rem' }}>{new Date(activePlan.startDate).toLocaleDateString()}</Typography>
                    </Box>
                  )}
                  {activePlan.endDate && (
                    <Box>
                      <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase' }}>End Date</Typography>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.85rem' }}>{new Date(activePlan.endDate).toLocaleDateString()}</Typography>
                    </Box>
                  )}
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Chip
                  label={activePlan.status?.toUpperCase() || 'ACTIVE'}
                  size="small"
                  sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 800, fontSize: '0.6rem', letterSpacing: 1 }}
                />
                <Button
                  size="small"
                  color="error"
                  onClick={() => handleDeletePlan(activePlan._id)}
                  sx={{ fontFamily: FONT, fontSize: '0.65rem', fontWeight: 700 }}
                >
                  DELETE PLAN
                </Button>
              </Box>
            </Box>
          ) : (
            <EmptyState label="No overarching Macro Plan assigned. Bundle plans to sync targets." />
          )}
        </SectionCard>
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
                          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.82rem', lineHeight: 1.2 }}>
                            {plan.name || plan.title || 'Unnamed Plan'}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5 }}>
                            {plan.durationWeeks && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 0.4 }}>
                                <ClockIcon sx={{ fontSize: 11 }} /> {plan.durationWeeks}w
                              </Typography>
                            )}
                            {plan.days?.length > 0 && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT }}>
                                {plan.days.length} day{plan.days.length > 1 ? 's' : ''}
                              </Typography>
                            )}
                            {plan.exercises?.length > 0 && (
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT }}>
                                {plan.exercises.length} exercises
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Chip
                          label={plan.isActive ? 'ACTIVE' : 'DRAFT'}
                          size="small"
                          sx={{
                            height: 18, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT,
                            letterSpacing: 0.8, borderRadius: 1,
                            bgcolor: plan.isActive ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                            color: plan.isActive ? accent : 'text.disabled',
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
                          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.82rem', lineHeight: 1.2 }}>
                            {plan.name || plan.title || 'Unnamed Plan'}
                          </Typography>
                          {plan.targetCalories && (
                            <Typography variant="caption" sx={{ color: '#f59e0b', fontWeight: 800, fontFamily: FONT, fontSize: '0.65rem' }}>
                              {plan.targetCalories.toLocaleString()} kcal target
                            </Typography>
                          )}
                          <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5 }}>
                            {[
                              { label: 'P', value: plan.targetProtein, color: '#3b82f6' },
                              { label: 'C', value: plan.targetCarbs, color: '#f59e0b' },
                              { label: 'F', value: plan.targetFat, color: '#a855f7' },
                            ].filter((m) => m.value).map((m, j) => (
                              <Typography key={j} variant="caption" sx={{ color: m.color, fontSize: '0.6rem', fontFamily: FONT, fontWeight: 700 }}>
                                {m.label}: {m.value}g
                              </Typography>
                            ))}
                          </Box>
                        </Box>
                        <Chip
                          label={plan.isActive ? 'ACTIVE' : 'DRAFT'}
                          size="small"
                          sx={{
                            height: 18, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT,
                            letterSpacing: 0.8, borderRadius: 1,
                            bgcolor: plan.isActive ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.05)',
                            color: plan.isActive ? '#f59e0b' : 'text.disabled',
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
                        <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.68rem', letterSpacing: 0.5 }}>
                          {log.date ? new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Log Entry'}
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: '#f59e0b', fontSize: '0.75rem' }}>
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
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.6rem' }}>{macro.label}</Typography>
                              <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: FONT, color: macro.color, fontSize: '0.62rem' }}>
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

      {/* ── AI Adjustments & Recommendations ── */}
      <Box sx={{ mt: 3, mb: 3 }}>
        {adjustmentsError && (
          <Alert severity="error" sx={{ mb: 2, fontFamily: FONT }} onClose={clearAdjustmentsError}>
            {adjustmentsError}
          </Alert>
        )}
        <SectionCard
          isDark={isDark}
          icon={<BoltIcon sx={{ fontSize: 18 }} />}
          title="AI Adjustment Proposals"
          action={
            <Button
              size="small"
              onClick={handleGenerateProposal}
              disabled={isOperatingProposal}
              sx={{
                fontFamily: FONT, fontWeight: 900, fontSize: '0.7rem',
                letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
                borderRadius: 1.5, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 }
              }}
            >
              {isOperatingProposal ? 'GENERATING...' : 'GENERATE AI PROPOSAL'}
            </Button>
          }
        >
          {isLoadingProposals ? (
            <Skeleton variant="rounded" height={100} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
          ) : proposals.filter((p) => p.status === 'pending').length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {proposals.filter((p) => p.status === 'pending').map((proposal) => (
                <Box
                  key={proposal._id}
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.01)',
                  }}
                >
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.85rem', color: accent, mb: 1, textTransform: 'uppercase' }}>
                    Proposal generated on {new Date(proposal.createdAt).toLocaleDateString()} (v{proposal.planVersion})
                  </Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mb: 2, fontStyle: 'italic' }}>
                    "{proposal.summary}"
                  </Typography>

                  {proposal.workoutChanges && proposal.workoutChanges.length > 0 && (
                    <Box sx={{ mb: 2 }}>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', color: 'text.primary', mb: 1 }}>
                        WORKOUT ADJUSTMENTS
                      </Typography>
                      {proposal.workoutChanges.map((change, idx) => (
                        <Typography key={idx} sx={{ fontSize: '0.75rem', color: 'text.secondary', ml: 1, mb: 0.5 }}>
                          • <b>{change.exercise}</b> ({change.changeType}): Changed from <i>{change.currentValue || '—'}</i> to <b>{change.suggestedValue}</b> — <span style={{ color: accent }}>{change.reason}</span>
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {proposal.nutritionChanges && proposal.nutritionChanges.length > 0 && (
                    <Box sx={{ mb: 2.5 }}>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', color: 'text.primary', mb: 1 }}>
                        NUTRITION ADJUSTMENTS
                      </Typography>
                      {proposal.nutritionChanges.map((change, idx) => (
                        <Typography key={idx} sx={{ fontSize: '0.75rem', color: 'text.secondary', ml: 1, mb: 0.5 }}>
                          • <b>{change.field}</b>: Changed from <i>{change.currentValue || '—'}</i> to <b>{change.suggestedValue}</b> — <span style={{ color: '#f59e0b' }}>{change.reason}</span>
                        </Typography>
                      ))}
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2, borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
                    <TextField
                      label="Coach Review Notes"
                      size="small"
                      multiline
                      rows={2}
                      value={proposalNotes[proposal._id] || ''}
                      onChange={(e) => setProposalNotes((prev) => ({ ...prev, [proposal._id]: e.target.value }))}
                      placeholder="Enter approval/rejection comments or instructions..."
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontFamily: FONT,
                          fontSize: '0.8rem',
                          '& fieldset': { borderColor: 'divider' },
                        }
                      }}
                    />
                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleProposalAction(proposal._id, 'reject')}
                        sx={{ fontFamily: FONT, fontSize: '0.7rem', fontWeight: 700 }}
                      >
                        REJECT PROPOSAL
                      </Button>
                      <Button
                        size="small"
                        onClick={() => handleProposalAction(proposal._id, 'approve')}
                        sx={{
                          fontFamily: FONT, fontWeight: 900, fontSize: '0.7rem',
                          bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
                          px: 2.5, '&:hover': { bgcolor: accent, opacity: 0.9 }
                        }}
                      >
                        APPROVE & APPLY
                      </Button>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          ) : (
            <EmptyState label="No pending AI target-adjustment proposals found for this client." />
          )}
        </SectionCard>
      </Box>

      {/* ── Create Macro Plan Dialog ── */}
      <Dialog open={createPlanOpen} onClose={() => setCreatePlanOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: 1.5 }}>CREATE MACRO PLAN</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1.5 }}>
            <TextField
              label="Plan Title"
              value={createPlanForm.title}
              onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, title: e.target.value }))}
              fullWidth
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { fontFamily: FONT } }}
            />
            <TextField
              label="Goal / Focus"
              value={createPlanForm.goal}
              onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, goal: e.target.value }))}
              fullWidth
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { fontFamily: FONT } }}
            />
            <TextField
              label="Planned Sessions Count"
              type="number"
              value={createPlanForm.plannedSessions}
              onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, plannedSessions: e.target.value }))}
              fullWidth
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { fontFamily: FONT } }}
            />

            <FormControl fullWidth size="small">
              <InputLabel id="workout-plan-select-label" sx={{ fontFamily: FONT }}>Workout Plan</InputLabel>
              <Select
                labelId="workout-plan-select-label"
                value={createPlanForm.workoutPlanId}
                label="Workout Plan"
                onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, workoutPlanId: e.target.value }))}
                sx={{ fontFamily: FONT }}
              >
                {workoutPlans.map((wp) => (
                  <MenuItem key={wp._id} value={wp._id} sx={{ fontFamily: FONT }}>
                    {wp.title} ({wp.exercises?.length || 0} exercises)
                  </MenuItem>
                ))}
                {workoutPlans.length === 0 && (
                  <MenuItem value="" disabled sx={{ fontFamily: FONT }}>No workout plans found</MenuItem>
                )}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel id="nutrition-plan-select-label" sx={{ fontFamily: FONT }}>Nutrition Plan</InputLabel>
              <Select
                labelId="nutrition-plan-select-label"
                value={createPlanForm.nutritionPlanId}
                label="Nutrition Plan"
                onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, nutritionPlanId: e.target.value }))}
                sx={{ fontFamily: FONT }}
              >
                {nutritionPlans.map((np) => (
                  <MenuItem key={np._id} value={np._id} sx={{ fontFamily: FONT }}>
                    {np.title} ({np.targetCalories} kcal)
                  </MenuItem>
                ))}
                {nutritionPlans.length === 0 && (
                  <MenuItem value="" disabled sx={{ fontFamily: FONT }}>No nutrition plans found</MenuItem>
                )}
              </Select>
            </FormControl>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Start Date"
                type="date"
                value={createPlanForm.startDate}
                onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, startDate: e.target.value }))}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: FONT } }}
              />
              <TextField
                label="End Date"
                type="date"
                value={createPlanForm.endDate}
                onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, endDate: e.target.value }))}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiOutlinedInput-root': { fontFamily: FONT } }}
              />
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={createPlanForm.isActive}
                  onChange={(e) => setCreatePlanForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                />
              }
              label="Set as Active Macro Program"
              sx={{ '& .MuiFormControlLabel-label': { fontFamily: FONT, fontSize: '0.85rem' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setCreatePlanOpen(false)} color="inherit" sx={{ fontFamily: FONT, fontWeight: 700 }}>
            CANCEL
          </Button>
          <Button
            onClick={handleCreatePlan}
            disabled={isSavingPlan}
            sx={{
              fontFamily: FONT, fontWeight: 900,
              bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
              px: 3, '&:hover': { bgcolor: accent, opacity: 0.9 }
            }}
          >
            {isSavingPlan ? 'SAVING...' : 'CREATE PLAN'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ClientProfile;
