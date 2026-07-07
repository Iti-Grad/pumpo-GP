import { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Skeleton, Divider, Avatar, Menu, MenuItem,
  useTheme, Chip, CircularProgress,
} from '@mui/material';
import {
  ArrowDropDown,
  CheckCircle as CheckIcon,
  AutoAwesome as AiIcon,
  Bolt as BoltIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import useClientsStore from '../../store/coach/clients/clientsStore';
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

export default function Analysis() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const clients = useClientsStore((s) => s.clients);
  const fetchClients = useClientsStore((s) => s.fetchClients);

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
    }
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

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
      await approvePlanAdjustment(planAdjustment._id);
      toast.success('Plan adjustment approved and applied');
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
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.overview.ai_intelligence')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 0.5 }}>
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
                sx={{ width: 28, height: 28, fontSize: '0.68rem', fontWeight: 900, fontFamily: FONT, bgcolor: getLimeAlpha(isDark, 0.15), color: accent }}
              >
                {(activeClient?.profile?.fullName || activeClient?.username || '?').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
              </Avatar>
            }
            endIcon={<ArrowDropDown sx={{ fontSize: '1rem' }} />}
            sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.8rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.primary', bgcolor: getLimeAlpha(isDark, 0.04), '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.08) }, px: 1.5, gap: 1, textTransform: 'none' }}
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
              <MenuItem disabled sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.disabled' }}>No active clients</MenuItem>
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
                    <Avatar src={client.profile?.avatar} sx={{ width: 32, height: 32, fontSize: '0.72rem', fontWeight: 900, fontFamily: FONT, bgcolor: getLimeAlpha(isDark, 0.15), color: isSelected ? accent : 'text.secondary' }}>
                      {initials}
                    </Avatar>
                    <Box>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.83rem', fontFamily: FONT, color: isSelected ? accent : 'text.primary' }}>{name}</Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>{client.email}</Typography>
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
              sx={{ bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontFamily: FONT, letterSpacing: 1.2, fontSize: '0.7rem', borderRadius: 1.5, '&:hover': { bgcolor: accent }, '&.Mui-disabled': { opacity: 0.5 } }}
            >
              {isGeneratingAnalysis ? 'ANALYZING…' : 'GENERATE ANALYSIS'}
            </Button>
            <Button
              variant="outlined"
              startIcon={isGeneratingRecommendations ? <CircularProgress size={14} /> : <BoltIcon sx={{ fontSize: 16 }} />}
              onClick={handleGenerateRecommendations}
              disabled={isGeneratingRecommendations || !analysis}
              sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1.2, fontSize: '0.7rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.secondary', '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
            >
              {isGeneratingRecommendations ? 'GENERATING…' : 'GENERATE RECOMMENDATIONS'}
            </Button>
            <Button
              variant="outlined"
              startIcon={isGeneratingPlanAdjustment ? <CircularProgress size={14} /> : <AiIcon sx={{ fontSize: 16 }} />}
              onClick={handleGeneratePlanAdjustment}
              disabled={isGeneratingPlanAdjustment || !analysis?.recommendations?.length}
              sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1.2, fontSize: '0.7rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.secondary', '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
            >
              {isGeneratingPlanAdjustment ? 'GENERATING…' : 'GENERATE PLAN ADJUSTMENT'}
            </Button>
          </Box>

          {isLoadingAnalysis ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={40} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
            </Box>
          ) : !analysis ? (
            <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 0.5 }}>
              No analysis generated yet for {activeClient?.profile?.fullName || activeClient?.username || 'this client'}. Click &ldquo;Generate Analysis&rdquo; to run the AI monthly review.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

              {/* summary + scores */}
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                    Summary
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: FONT, lineHeight: 1.5 }}>
                    {analysis.summary}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', justifyContent: { md: 'flex-end' } }}>
                  <Chip
                    label={`Adherence ${analysis.adherenceScore ?? '—'}%`}
                    sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.68rem', bgcolor: getLimeAlpha(isDark, 0.1), color: accent, borderRadius: 1.5 }}
                  />
                  <Chip
                    label={`${(analysis.riskLevel || 'low').toUpperCase()} RISK`}
                    sx={{
                      fontWeight: 800, fontFamily: FONT, fontSize: '0.68rem', borderRadius: 1.5,
                      bgcolor: `${RISK_COLOR[analysis.riskLevel] || RISK_COLOR.low}18`,
                      color: RISK_COLOR[analysis.riskLevel] || RISK_COLOR.low,
                    }}
                  />
                </Box>
              </Box>

              {/* strengths / weaknesses */}
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: accent, letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}>
                    Strengths
                  </Typography>
                  {analysis.strengths?.length > 0 ? (
                    <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {analysis.strengths.map((s, i) => (
                        <Typography key={i} component="li" variant="body2" sx={{ fontFamily: FONT, fontSize: '0.8rem' }}>{s}</Typography>
                      ))}
                    </Box>
                  ) : <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT }}>None noted</Typography>}
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: theme.palette.error.main, letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}>
                    Weaknesses
                  </Typography>
                  {analysis.weaknesses?.length > 0 ? (
                    <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {analysis.weaknesses.map((w, i) => (
                        <Typography key={i} component="li" variant="body2" sx={{ fontFamily: FONT, fontSize: '0.8rem' }}>{w}</Typography>
                      ))}
                    </Box>
                  ) : <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT }}>None noted</Typography>}
                </Box>
              </Box>

              {/* recommendations */}
              {analysis.recommendations?.length > 0 && (
                <Box>
                  <Divider sx={{ mb: 2, borderColor: 'divider' }} />
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
                    Recommendations
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {analysis.recommendations.map((r, i) => (
                      <Box key={i} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.82rem' }}>{r.title}</Typography>
                          <Chip
                            label={r.priority?.toUpperCase()}
                            size="small"
                            sx={{ height: 18, fontSize: '0.55rem', fontWeight: 800, fontFamily: FONT, bgcolor: `${PRIORITY_COLOR[r.priority] || PRIORITY_COLOR.medium}18`, color: PRIORITY_COLOR[r.priority] || PRIORITY_COLOR.medium, borderRadius: 1 }}
                          />
                        </Box>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, display: 'block', mb: 0.5 }}>{r.reason}</Typography>
                        <Typography variant="body2" sx={{ fontFamily: FONT, fontSize: '0.8rem', fontWeight: 600 }}>{r.action}</Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}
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
                <Typography sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.85rem' }}>Proposed Changes</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  startIcon={isRejectingPlanAdjustment ? <CircularProgress size={12} /> : <CloseIcon sx={{ fontSize: 14 }} />}
                  onClick={handleRejectPlanAdjustment}
                  disabled={isApprovingPlanAdjustment || isRejectingPlanAdjustment}
                  sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.65rem', letterSpacing: 1, color: theme.palette.error.main, border: `1px solid ${theme.palette.error.main}40`, borderRadius: 1.5 }}
                >
                  REJECT
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={isApprovingPlanAdjustment ? <CircularProgress size={12} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <CheckIcon sx={{ fontSize: 14 }} />}
                  onClick={handleApprovePlanAdjustment}
                  disabled={isApprovingPlanAdjustment || isRejectingPlanAdjustment}
                  sx={{ bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontFamily: FONT, fontSize: '0.65rem', letterSpacing: 1, borderRadius: 1.5, '&:hover': { bgcolor: accent } }}
                >
                  APPROVE
                </Button>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ fontFamily: FONT, color: 'text.secondary', mb: 2 }}>
              {planAdjustment.summary}
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
              {/* workout changes */}
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: accent, letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}>
                  Workout Changes
                </Typography>
                {planAdjustment.workoutChanges?.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {planAdjustment.workoutChanges.map((c, i) => (
                      <Box key={i} sx={{ p: 1.5, borderRadius: 2, bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', border: '1px solid', borderColor: 'divider' }}>
                        <Typography sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.78rem' }}>
                          {c.exercise} — {c.changeType}: {String(c.currentValue ?? '—')} → {String(c.suggestedValue ?? '—')}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT }}>{c.reason}</Typography>
                      </Box>
                    ))}
                  </Box>
                ) : <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT }}>No workout changes proposed</Typography>}
              </Box>

              {/* nutrition changes */}
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#f59e0b', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}>
                  Nutrition Changes
                </Typography>
                {planAdjustment.nutritionChanges?.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {planAdjustment.nutritionChanges.map((c, i) => (
                      <Box key={i} sx={{ p: 1.5, borderRadius: 2, bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', border: '1px solid', borderColor: 'divider' }}>
                        <Typography sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.78rem' }}>
                          {c.field}: {String(c.currentValue ?? '—')} → {String(c.suggestedValue ?? '—')}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT }}>{c.reason}</Typography>
                      </Box>
                    ))}
                  </Box>
                ) : <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT }}>No nutrition changes proposed</Typography>}
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
