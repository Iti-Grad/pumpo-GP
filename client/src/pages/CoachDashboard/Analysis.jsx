import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Skeleton, Divider, Avatar, Menu, MenuItem,
  useTheme, Chip, CircularProgress, TextField,
} from '@mui/material';
import {
  ArrowDropDown,
  CheckCircle as CheckIcon,
  AutoAwesome as AiIcon,
  Bolt as BoltIcon,
  Close as CloseIcon,
  Edit as EditIcon,
  FitnessCenter as WorkoutIcon,
  Restaurant as NutritionIcon,
  SelfImprovement as RecoveryIcon,
  WaterDrop as HydrationIcon,
  Spa as LifestyleIcon,
  TrendingUp as ProgressIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';

import SectionLabel from '../../components/ui/SectionLabel';
import useClientsStore from '../../store/coach/clients/clientsStore';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';
import {
  useAnalysis,
  useIsLoadingAnalysis,
  useIsGeneratingAnalysis,
  useIsGeneratingRecommendations,
  usePlanAdjustment,
  useIsLoadingPlanAdjustment,
  useIsGeneratingPlanAdjustment,
  useIsApprovingPlanAdjustment,
  useIsRejectingPlanAdjustment,
  useAnalysisActions,
} from '../../store/coach/analysis/analysisSelectors';

const RISK_COLOR = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' };
const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' };

// mirrors the recommendation category enum on the server (AIAnalysis.model.js)
const RECOMMENDATION_CATEGORIES = {
  workout: { label: 'Workout', color: '#22c55e', Icon: WorkoutIcon },
  nutrition: { label: 'Nutrition', color: '#f59e0b', Icon: NutritionIcon },
  recovery: { label: 'Recovery', color: '#3b82f6', Icon: RecoveryIcon },
  hydration: { label: 'Hydration', color: '#06b6d4', Icon: HydrationIcon },
  lifestyle: { label: 'Lifestyle', color: '#a855f7', Icon: LifestyleIcon },
  progress: { label: 'Progress', color: '#ec4899', Icon: ProgressIcon },
};
const OTHER_CATEGORY = { label: 'Other', color: '#94a3b8', Icon: BoltIcon };

// plans use `status`, not `isActive`; prefer the newest active one since an
// approved AI adjustment clones the plan into a new active version
const pickActivePlan = (plans) => {
  const active = plans.filter((p) => p.status === 'active');
  const pool = active.length > 0 ? active : plans;
  return [...pool].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
};

export default function Analysis() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const clients = useClientsStore((s) => s.clients);
  const fetchClients = useClientsStore((s) => s.fetchClients);

  // ── current active plan (full detail) ──
  const workoutPlans = useWorkoutsStore((s) => s.workoutPlans);
  const isLoadingWorkoutPlans = useWorkoutsStore((s) => s.isLoadingPlans);
  const fetchWorkoutPlans = useWorkoutsStore((s) => s.fetchWorkoutPlans);
  const nutritionPlans = useNutritionStore((s) => s.nutritionPlans);
  const isLoadingNutritionPlans = useNutritionStore((s) => s.isLoadingPlans);
  const fetchNutritionPlans = useNutritionStore((s) => s.fetchNutritionPlans);

  // ── AI analysis / recommendations ──
  const analysis = useAnalysis();
  const isLoadingAnalysis = useIsLoadingAnalysis();
  const isGeneratingAnalysis = useIsGeneratingAnalysis();
  const isGeneratingRecommendations = useIsGeneratingRecommendations();

  // ── AI plan adjustment ──
  const planAdjustment = usePlanAdjustment();
  const isLoadingPlanAdjustment = useIsLoadingPlanAdjustment();
  const isGeneratingPlanAdjustment = useIsGeneratingPlanAdjustment();
  const isApprovingPlanAdjustment = useIsApprovingPlanAdjustment();
  const isRejectingPlanAdjustment = useIsRejectingPlanAdjustment();

  const {
    fetchLatestAnalysis,
    generateAnalysis,
    generateRecommendations,
    fetchLatestPlanAdjustment,
    generatePlanAdjustment,
    approvePlanAdjustment,
    rejectPlanAdjustment,
  } = useAnalysisActions();

  const [pickedClientId, setPickedClientId] = useState(null);
  const [clientAnchor, setClientAnchor] = useState(null);
  const activeClient = clients.find((c) => c._id === pickedClientId) || clients?.[0];

  // ── plan adjustment edit mode ──
  const [isEditingProposal, setIsEditingProposal] = useState(false);
  const [editedWorkoutValues, setEditedWorkoutValues] = useState([]);
  const [editedNutritionValues, setEditedNutritionValues] = useState([]);

  useEffect(() => {
    if (clients.length === 0) fetchClients({ status: 'active', limit: 100 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (pickedClientId == null && clients.length > 0) {
      setPickedClientId(clients[0]?._id);
    }
  }, [clients.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (activeClient?._id) {
      fetchLatestAnalysis(activeClient._id);
      fetchLatestPlanAdjustment(activeClient._id);
      fetchWorkoutPlans({ userId: activeClient._id });
      fetchNutritionPlans({ userId: activeClient._id });
    }
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeWorkoutPlan = pickActivePlan(workoutPlans);
  const activeNutritionPlan = pickActivePlan(nutritionPlans);

  const groupedRecommendations = [...Object.keys(RECOMMENDATION_CATEGORIES), 'other']
    .map((category) => [
      category,
      (analysis?.recommendations || []).filter(
        (r) => (RECOMMENDATION_CATEGORIES[r.category] ? r.category : 'other') === category,
      ),
    ])
    .filter(([, recs]) => recs.length > 0);

  // reset edit state whenever a new/different proposal loads
  useEffect(() => {
    setIsEditingProposal(false);
    setEditedWorkoutValues((planAdjustment?.workoutChanges || []).map((c) => String(c.suggestedValue ?? '')));
    setEditedNutritionValues((planAdjustment?.nutritionChanges || []).map((c) => String(c.suggestedValue ?? '')));
  }, [planAdjustment?._id]);

  const handleGenerateAnalysis = async () => {
    if (!activeClient?._id) { toast.error('No client selected'); return; }
    try {
      await generateAnalysis(activeClient._id);
      toast.success('Client analysis generated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to generate client analysis');
    }
  };

  const handleGenerateRecommendations = async () => {
    if (!activeClient?._id) { toast.error('No client selected'); return; }
    try {
      await generateRecommendations(activeClient._id);
      toast.success('Recommendations generated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to generate recommendations');
    }
  };

  const handleGeneratePlanAdjustment = async () => {
    if (!activeClient?._id) { toast.error('No client selected'); return; }
    try {
      await generatePlanAdjustment(activeClient._id);
      toast.success('Plan adjustment proposal generated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to generate plan adjustment proposal');
    }
  };

  const handleApprovePlanAdjustment = async () => {
    if (!planAdjustment?._id) return;
    try {
      const overrides = {
        workoutChanges: editedWorkoutValues.map((v) => ({ suggestedValue: v })),
        nutritionChanges: editedNutritionValues.map((v) => ({ suggestedValue: v })),
      };
      await approvePlanAdjustment(planAdjustment._id, undefined, overrides);
      toast.success('Plan adjustment approved and applied');
      setIsEditingProposal(false);
      // reload the plans so the newly applied version shows up everywhere
      if (activeClient?._id) {
        fetchWorkoutPlans({ userId: activeClient._id });
        fetchNutritionPlans({ userId: activeClient._id });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to approve plan adjustment');
    }
  };

  const handleRejectPlanAdjustment = async () => {
    if (!planAdjustment?._id) return;
    try {
      await rejectPlanAdjustment(planAdjustment._id);
      toast.success('Plan adjustment rejected');
    } catch (err) {
      toast.error(err.message || 'Failed to reject plan adjustment');
    }
  };

  const handleUpdateWorkoutValue = (index, value) => {
    setEditedWorkoutValues((prev) => prev.map((v, i) => (i === index ? value : v)));
  };

  const handleUpdateNutritionValue = (index, value) => {
    setEditedNutritionValues((prev) => prev.map((v, i) => (i === index ? value : v)));
  };

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* ── Header ── */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexDirection: isRTL ? 'row-reverse' : 'row',
          flexWrap: 'wrap',
          gap: 2,
          mb: 4,
        }}
      >
        <Box sx={{ textAlign: isRTL ? 'right' : 'left' }}>
          <SectionLabel>{t('coach.dashboard')}</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.overview.ai_intelligence')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', letterSpacing: 0.5 }}>
            Monthly analysis, recommendations, and AI-proposed plan adjustments
          </Typography>
        </Box>

        {/* ── Client Picker ── */}
        <Box>
          <Button
            onClick={(e) => setClientAnchor(e.currentTarget)}
            startIcon={
              <Avatar
                src={activeClient?.profile?.avatar}
                sx={{ width: 28, height: 28, fontSize: '0.68rem', fontWeight: 900, bgcolor: getLimeAlpha(isDark, 0.15), color: accent }}
              >
                {(activeClient?.profile?.fullName || activeClient?.username || '?').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
              </Avatar>
            }
            endIcon={<ArrowDropDown sx={{ fontSize: '1rem' }} />}
            sx={{ fontWeight: 800, fontSize: '0.8rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.primary', bgcolor: getLimeAlpha(isDark, 0.04), '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.08) }, px: 1.5, gap: 1, textTransform: 'none' }}
          >
            {activeClient?.profile?.fullName || activeClient?.username || 'Select Client'}
          </Button>
          <Menu
            anchorEl={clientAnchor}
            open={Boolean(clientAnchor)}
            onClose={() => setClientAnchor(null)}
            PaperProps={{ sx: { ...getGlowStripe(isDark), mt: 1, minWidth: 240, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, backgroundImage: 'none', boxShadow: `0 8px 32px ${getLimeAlpha(isDark, 0.12)}` } }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            {clients.length === 0 ? (
              <MenuItem disabled sx={{ fontSize: '0.8rem', color: 'text.disabled' }}>No active clients</MenuItem>
            ) : (
              clients.map((client) => {
                const name = client.profile?.fullName || client.username || 'Unknown';
                const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
                const isSelected = client._id === activeClient?._id;
                return (
                  <MenuItem
                    key={client._id}
                    onClick={() => { setPickedClientId(client._id); setClientAnchor(null); }}
                    selected={isSelected}
                    sx={{ gap: 1.5, py: 1.2, px: 2, '&.Mui-selected': { bgcolor: getLimeAlpha(isDark, 0.1) }, '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) } }}
                  >
                    <Avatar src={client.profile?.avatar} sx={{ width: 32, height: 32, fontSize: '0.72rem', fontWeight: 900, bgcolor: getLimeAlpha(isDark, 0.15), color: isSelected ? accent : 'text.secondary' }}>
                      {initials}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.83rem', color: isSelected ? accent : 'text.primary' }}>{name}</Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled' }}>{client.email}</Typography>
                    </Box>
                    {isSelected && <CheckIcon sx={{ ml: 'auto', fontSize: '1rem', color: accent }} />}
                  </MenuItem>
                );
              })
            )}
          </Menu>
        </Box>
      </Box>

      {/* ── Monthly Analysis ── */}
      <Box sx={{ mb: 4 }}>
        <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>Monthly Analysis</SectionLabel>
        <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 3 }}>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
            <Button
              variant="contained"
              startIcon={isGeneratingAnalysis ? <CircularProgress size={14} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <AiIcon sx={{ fontSize: 16 }} />}
              onClick={handleGenerateAnalysis}
              disabled={isGeneratingAnalysis || !activeClient}
              sx={{ bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, letterSpacing: 1.2, fontSize: '0.7rem', borderRadius: 1.5, '&:hover': { bgcolor: accent }, '&.Mui-disabled': { opacity: 0.5 } }}
            >
              {isGeneratingAnalysis ? 'ANALYZING…' : 'GENERATE ANALYSIS'}
            </Button>
            <Button
              variant="outlined"
              startIcon={isGeneratingRecommendations ? <CircularProgress size={14} /> : <BoltIcon sx={{ fontSize: 16 }} />}
              onClick={handleGenerateRecommendations}
              disabled={isGeneratingRecommendations || !analysis}
              sx={{ fontWeight: 800, letterSpacing: 1.2, fontSize: '0.7rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.secondary', '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
            >
              {isGeneratingRecommendations ? 'GENERATING…' : 'GENERATE RECOMMENDATIONS'}
            </Button>
            <Button
              variant="outlined"
              startIcon={isGeneratingPlanAdjustment ? <CircularProgress size={14} /> : <AiIcon sx={{ fontSize: 16 }} />}
              onClick={handleGeneratePlanAdjustment}
              disabled={isGeneratingPlanAdjustment || !analysis?.recommendations?.length}
              sx={{ fontWeight: 800, letterSpacing: 1.2, fontSize: '0.7rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.secondary', '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
            >
              {isGeneratingPlanAdjustment ? 'GENERATING…' : 'GENERATE PLAN ADJUSTMENT'}
            </Button>
          </Box>

          {isLoadingAnalysis ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={40} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
            </Box>
          ) : !analysis ? (
            <Typography variant="caption" sx={{ color: 'text.disabled', letterSpacing: 0.5 }}>
              No analysis generated yet for {activeClient?.profile?.fullName || activeClient?.username || 'this client'}. Click &ldquo;Generate Analysis&rdquo; to run the AI monthly review.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

              {/* summary + scores */}
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                    Summary
                  </Typography>
                  <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                    {analysis.summary}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', justifyContent: { md: 'flex-end' } }}>
                  <Chip
                    label={`Adherence ${analysis.adherenceScore ?? '—'}%`}
                    sx={{ fontWeight: 800, fontSize: '0.68rem', bgcolor: getLimeAlpha(isDark, 0.1), color: accent, borderRadius: 1.5 }}
                  />
                  <Chip
                    label={`${(analysis.riskLevel || 'low').toUpperCase()} RISK`}
                    sx={{
                      fontWeight: 800, fontSize: '0.68rem', borderRadius: 1.5,
                      bgcolor: `${RISK_COLOR[analysis.riskLevel] || RISK_COLOR.low}18`,
                      color: RISK_COLOR[analysis.riskLevel] || RISK_COLOR.low,
                    }}
                  />
                </Box>
              </Box>

              {/* strengths / weaknesses */}
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: accent, letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 1 }}>
                    Strengths
                  </Typography>
                  {analysis.strengths?.length > 0 ? (
                    <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {analysis.strengths.map((s, i) => (
                        <Typography key={i} component="li" variant="body2" sx={{ fontSize: '0.8rem' }}>{s}</Typography>
                      ))}
                    </Box>
                  ) : <Typography variant="caption" sx={{ color: 'text.disabled' }}>None noted</Typography>}
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: theme.palette.error.main, letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 1 }}>
                    Weaknesses
                  </Typography>
                  {analysis.weaknesses?.length > 0 ? (
                    <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {analysis.weaknesses.map((w, i) => (
                        <Typography key={i} component="li" variant="body2" sx={{ fontSize: '0.8rem' }}>{w}</Typography>
                      ))}
                    </Box>
                  ) : <Typography variant="caption" sx={{ color: 'text.disabled' }}>None noted</Typography>}
                </Box>
              </Box>

              {/* recommendations */}
              {analysis.recommendations?.length > 0 && (
                <Box>
                  <Divider sx={{ mb: 2, borderColor: 'divider' }} />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
                    Recommendations
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {groupedRecommendations.map(([category, recs]) => {
                      const meta = RECOMMENDATION_CATEGORIES[category] || OTHER_CATEGORY;
                      const CategoryIcon = meta.Icon;
                      return (
                        <Box key={category}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                            <CategoryIcon sx={{ fontSize: 15, color: meta.color }} />
                            <Typography variant="caption" sx={{ fontWeight: 800, color: meta.color, letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase' }}>
                              {meta.label}
                            </Typography>
                            <Chip
                              label={recs.length}
                              size="small"
                              sx={{ height: 16, fontSize: '0.55rem', fontWeight: 800, bgcolor: `${meta.color}18`, color: meta.color, borderRadius: 1 }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            {recs.map((r, i) => (
                              <Box key={i} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', borderInlineStartColor: `${meta.color}60`, borderInlineStartWidth: 3, bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                  <Typography sx={{ fontWeight: 900, fontSize: '0.82rem' }}>{r.title}</Typography>
                                  <Chip
                                    label={r.priority?.toUpperCase()}
                                    size="small"
                                    sx={{ height: 18, fontSize: '0.55rem', fontWeight: 800, bgcolor: `${PRIORITY_COLOR[r.priority] || PRIORITY_COLOR.medium}18`, color: PRIORITY_COLOR[r.priority] || PRIORITY_COLOR.medium, borderRadius: 1 }}
                                  />
                                </Box>
                                <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 0.5 }}>{r.reason}</Typography>
                                <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>{r.action}</Typography>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      {/* ── Current Active Plan (full detail) ── */}
      <Box sx={{ mb: 4 }}>
        <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>Current Active Plan</SectionLabel>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>

          {/* workout plan */}
          <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <WorkoutIcon sx={{ fontSize: 17, color: accent }} />
              <Typography sx={{ fontWeight: 900, fontSize: '0.85rem' }}>
                {activeWorkoutPlan?.title || 'Workout Plan'}
              </Typography>
            </Box>
            {isLoadingWorkoutPlans ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={72} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
              </Box>
            ) : !activeWorkoutPlan || activeWorkoutPlan.exercises?.length === 0 ? (
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>No active workout plan for this client</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxHeight: 420, overflowY: 'auto', pr: 0.5 }}>
                {activeWorkoutPlan.exercises.map((ex, i) => (
                  <Box key={i} sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.8rem' }}>{ex.exerciseName}</Typography>
                      {ex.day && (
                        <Chip label={ex.day} size="small" sx={{ height: 18, fontSize: '0.55rem', fontWeight: 800, bgcolor: getLimeAlpha(isDark, 0.1), color: accent, borderRadius: 1 }} />
                      )}
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 1, mt: 1 }}>
                      {[
                        { label: 'Sets', val: ex.sets },
                        { label: 'Reps', val: ex.reps },
                        { label: 'Weight', val: ex.targetWeight != null ? `${ex.targetWeight}kg` : null },
                      ].map((stat, j) => (
                        <Box key={j} sx={{ p: 0.75, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
                          <Typography variant="caption" sx={{ fontSize: '0.52rem', fontWeight: 800, display: 'block', color: 'text.disabled', letterSpacing: 1 }}>{stat.label.toUpperCase()}</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 900, fontSize: '0.78rem' }}>{stat.val ?? '—'}</Typography>
                        </Box>
                      ))}
                    </Box>
                    {ex.notes && (
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem', display: 'block', mt: 0.75 }}>{ex.notes}</Typography>
                    )}
                  </Box>
                ))}
              </Box>
            )}
          </Box>

          {/* nutrition plan */}
          <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <NutritionIcon sx={{ fontSize: 17, color: '#f59e0b' }} />
              <Typography sx={{ fontWeight: 900, fontSize: '0.85rem' }}>
                {activeNutritionPlan?.title || 'Nutrition Plan'}
              </Typography>
            </Box>
            {isLoadingNutritionPlans ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={72} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
              </Box>
            ) : !activeNutritionPlan ? (
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>No active nutrition plan for this client</Typography>
            ) : (
              <>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, mb: 2 }}>
                  {[
                    { label: 'Calories', val: activeNutritionPlan.targetCalories, unit: 'kcal', color: '#f59e0b' },
                    { label: 'Protein', val: activeNutritionPlan.targetProtein, unit: 'g', color: '#3b82f6' },
                    { label: 'Carbs', val: activeNutritionPlan.targetCarbs, unit: 'g', color: '#f59e0b' },
                    { label: 'Fats', val: activeNutritionPlan.targetFats, unit: 'g', color: '#a855f7' },
                  ].map((m, i) => (
                    <Box key={i} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ fontSize: '0.52rem', fontWeight: 800, display: 'block', color: 'text.disabled', letterSpacing: 1 }}>{m.label.toUpperCase()}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 900, fontSize: '0.78rem', color: m.color }}>{m.val != null ? `${m.val}${m.unit}` : '—'}</Typography>
                    </Box>
                  ))}
                </Box>
                {activeNutritionPlan.meals?.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxHeight: 300, overflowY: 'auto', pr: 0.5 }}>
                    {activeNutritionPlan.meals.map((meal, i) => (
                      <Box key={i} sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.8rem' }}>{meal.mealName}</Typography>
                          {meal.calories != null && (
                            <Typography variant="caption" sx={{ fontWeight: 800, color: '#f59e0b', fontSize: '0.7rem' }}>{meal.calories} kcal</Typography>
                          )}
                        </Box>
                        {meal.time && (
                          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem' }}>{meal.time}</Typography>
                        )}
                        {meal.foods?.length > 0 && (
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block', mt: 0.5 }}>
                            {meal.foods.join(', ')}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="caption" sx={{ color: 'text.disabled' }}>No meals defined yet</Typography>
                )}
              </>
            )}
          </Box>
        </Box>
      </Box>

      {/* ── AI Plan Adjustment Proposal ── */}
      {!isLoadingPlanAdjustment && planAdjustment?.status === 'pending' && (
        <Box>
          <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>Plan Adjustment Proposal</SectionLabel>
          <Box sx={{ ...getGlowStripe(isDark), border: `1px solid ${getLimeAlpha(isDark, 0.25)}`, borderRadius: 3, bgcolor: 'background.paper', p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AiIcon sx={{ fontSize: 18, color: accent }} />
                <Typography sx={{ fontWeight: 900, fontSize: '0.85rem' }}>Proposed Changes</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                  onClick={() => setIsEditingProposal((prev) => !prev)}
                  disabled={isApprovingPlanAdjustment || isRejectingPlanAdjustment}
                  sx={{
                    fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1, borderRadius: 1.5,
                    color: isEditingProposal ? accent : 'text.secondary',
                    border: `1px solid ${isEditingProposal ? accent : getLimeAlpha(isDark, 0.2)}`,
                    bgcolor: isEditingProposal ? getLimeAlpha(isDark, 0.08) : 'transparent',
                  }}
                >
                  {isEditingProposal ? 'EDITING…' : 'EDIT'}
                </Button>
                <Button
                  size="small"
                  startIcon={isRejectingPlanAdjustment ? <CircularProgress size={12} /> : <CloseIcon sx={{ fontSize: 14 }} />}
                  onClick={handleRejectPlanAdjustment}
                  disabled={isApprovingPlanAdjustment || isRejectingPlanAdjustment}
                  sx={{ fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1, color: theme.palette.error.main, border: `1px solid ${theme.palette.error.main}40`, borderRadius: 1.5 }}
                >
                  REJECT
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={isApprovingPlanAdjustment ? <CircularProgress size={12} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <CheckIcon sx={{ fontSize: 14 }} />}
                  onClick={handleApprovePlanAdjustment}
                  disabled={isApprovingPlanAdjustment || isRejectingPlanAdjustment}
                  sx={{ bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontSize: '0.65rem', letterSpacing: 1, borderRadius: 1.5, '&:hover': { bgcolor: accent } }}
                >
                  APPROVE
                </Button>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              {planAdjustment.summary}
            </Typography>

            {isEditingProposal && (
              <Typography variant="caption" sx={{ display: 'block', mb: 2, color: accent, fontWeight: 700, letterSpacing: 0.5 }}>
                Editing suggested values — click Approve to apply your edits to the client's plan.
              </Typography>
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
              {/* workout changes — styled like the workout-plan exercise cards */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                  <WorkoutIcon sx={{ fontSize: 15, color: accent }} />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: accent, letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase' }}>
                    Workout Changes
                  </Typography>
                </Box>
                {planAdjustment.workoutChanges?.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {planAdjustment.workoutChanges.map((c, i) => (
                      <Box
                        key={i}
                        sx={{
                          ...getGlowStripe(isDark), p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                          bgcolor: 'background.default', transition: 'border-color 0.2s',
                          '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.82rem', mb: 0.3 }}>
                          {c.exercise}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', letterSpacing: 0.5, display: 'block', mb: 1.2 }}>
                          {c.changeType?.toUpperCase()}
                        </Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 1 }}>
                          <Box sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
                            <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, display: 'block', color: 'text.disabled', letterSpacing: 1 }}>CURRENT</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 900 }}>{String(c.currentValue ?? '—')}</Typography>
                          </Box>
                          <Box sx={{ p: 1, bgcolor: getLimeAlpha(isDark, 0.06), borderRadius: 1.5, textAlign: 'center' }}>
                            <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, display: 'block', color: accent, letterSpacing: 1 }}>SUGGESTED</Typography>
                            {isEditingProposal ? (
                              <TextField
                                value={editedWorkoutValues[i] ?? ''}
                                onChange={(e) => handleUpdateWorkoutValue(i, e.target.value)}
                                size="small"
                                variant="standard"
                                inputProps={{ style: { textAlign: 'center', fontWeight: 900 } }}
                                sx={{ width: '100%' }}
                              />
                            ) : (
                              <Typography variant="body2" sx={{ fontWeight: 900, color: accent }}>{String(c.suggestedValue ?? '—')}</Typography>
                            )}
                          </Box>
                        </Box>
                        <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 1 }}>{c.reason}</Typography>
                      </Box>
                    ))}
                  </Box>
                ) : <Typography variant="caption" sx={{ color: 'text.disabled' }}>No workout changes proposed</Typography>}
              </Box>

              {/* nutrition changes — styled like the nutrition-plan macro rows */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                  <NutritionIcon sx={{ fontSize: 15, color: '#f59e0b' }} />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#f59e0b', letterSpacing: 1.5, fontSize: '0.6rem', textTransform: 'uppercase' }}>
                    Nutrition Changes
                  </Typography>
                </Box>
                {planAdjustment.nutritionChanges?.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {planAdjustment.nutritionChanges.map((c, i) => (
                      <Box
                        key={i}
                        sx={{
                          ...getGlowStripe(isDark), p: 1.5, borderRadius: 2,
                          bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                          border: '1px solid', borderColor: 'divider',
                          display: 'flex', alignItems: 'center', gap: 1.5,
                          transition: 'border-color 0.2s', '&:hover': { borderColor: '#f59e0b40' },
                        }}
                      >
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f59e0b', boxShadow: '0 0 6px #f59e0b80', flexShrink: 0 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="caption" sx={{ fontWeight: 900, fontSize: '0.72rem', letterSpacing: 0.5, display: 'block', lineHeight: 1.2 }}>
                            {c.field}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>{c.reason}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.72rem', textDecoration: 'line-through' }}>
                            {String(c.currentValue ?? '—')}
                          </Typography>
                          {isEditingProposal ? (
                            <TextField
                              value={editedNutritionValues[i] ?? ''}
                              onChange={(e) => handleUpdateNutritionValue(i, e.target.value)}
                              size="small"
                              variant="standard"
                              inputProps={{ style: { textAlign: 'center', fontWeight: 900, width: 56 } }}
                            />
                          ) : (
                            <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#f59e0b' }}>
                              {String(c.suggestedValue ?? '—')}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : <Typography variant="caption" sx={{ color: 'text.disabled' }}>No nutrition changes proposed</Typography>}
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
