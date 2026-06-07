import { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Button,
  IconButton,
  useTheme,
  LinearProgress,
  TextField,
  Checkbox,
  FormControlLabel,
  Skeleton,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Send,
  AttachFile,
  Mic,
  TrendingDown,
  History as HistoryIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import useCheckinsStore from '../../store/coach/checkins/checkinsStore';
import useClientsStore from '../../store/coach/clients/clientsStore';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children, sx = {} }) => (
  <Typography
    variant="caption"
    sx={{
      fontWeight: 800,
      color: 'text.disabled',
      letterSpacing: 2.5,
      fontSize: '0.62rem',
      fontFamily: FONT,
      textTransform: 'uppercase',
      display: 'block',
      mb: 1.5,
      ...sx,
    }}
  >
    {children}
  </Typography>
);

const CheckIns = () => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── store ──
  const clientLogs = useCheckinsStore((state) => state.clientLogs);
  const scores = useCheckinsStore((state) => state.scores);
  const isLoadingLogs = useCheckinsStore((state) => state.isLoadingLogs);
  const fetchClientLogs = useCheckinsStore((state) => state.fetchClientLogs);
  const fetchScores = useCheckinsStore((state) => state.fetchScores);
  const submitAdherenceScore = useCheckinsStore((state) => state.submitAdherenceScore);

  // get selected client from clients store
  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);

  // use first client as fallback if no selected client
  const activeClient = selectedClient || clients?.[0];

  // ── local state ──
  const [feedback, setFeedback] = useState('');
  const [updateNutrition, setUpdateNutrition] = useState(false);
  const [scheduleCall, setScheduleCall] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // fetch logs and scores on mount if we have a client
  useEffect(() => {
    if (activeClient?._id) {
      fetchClientLogs(activeClient._id);
      fetchScores(activeClient._id);
    }
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── weight data — from logs or fallback ──
  const weightData = clientLogs?.weightHistory || [
    { day: 'MON', val: 188.2 },
    { day: 'TUE', val: 187.5 },
    { day: 'WED', val: 187.8 },
    { day: 'THU', val: 187.2 },
    { day: 'FRI', val: 187.0 },
    { day: 'SAT', val: 186.8 },
    { day: 'SUN', val: 186.2, active: true },
  ];

  // ── feedback scores — from store or fallback ──
  const latestScore = scores?.[0];
  const feedbackItems = [
    {
      label: t('coach.checkins.energy_question'),
      value: latestScore?.energyScore ? `${latestScore.energyScore} / 10` : '8.5 / 10',
      percent: latestScore?.energyScore ? latestScore.energyScore * 10 : 85,
    },
    {
      label: t('coach.checkins.nutrition_question'),
      value: latestScore?.nutritionAdherence ? `${latestScore.nutritionAdherence}%` : '95%',
      percent: latestScore?.nutritionAdherence || 95,
    },
  ];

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
      setUpdateNutrition(false);
      setScheduleCall(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const iconBtnSx = {
    border: '1px solid',
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 1.5,
    color: 'text.secondary',
    transition: 'all 0.2s',
    '&:hover': {
      borderColor: 'primary.main',
      color: 'primary.main',
      bgcolor: 'rgba(198,241,53,0.06)',
    },
  };

  return (
    <Box>
      {/* ── Coach Intelligence Bar ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
          Coach Intelligence
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1,
            bgcolor: 'background.paper',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 1.5, px: 1.5, py: 0.7,
            transition: 'border-color 0.2s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.25) },
            '&:focus-within': { borderColor: getAccentColor(isDark), boxShadow: `0 0 0 3px ${getLimeAlpha(isDark, 0.08)}` },
          }}>
            <SearchIcon sx={{ color: 'text.disabled', fontSize: 16 }} />
            <TextField
              variant="standard"
              placeholder="Search client data..."
              InputProps={{
                disableUnderline: true,
                sx: { fontSize: '0.78rem', fontFamily: FONT, fontWeight: 600, letterSpacing: 0.5, '& input::placeholder': { color: 'text.disabled', opacity: 1 } },
              }}
            />
          </Box>
          <IconButton size="small" sx={iconBtnSx}><NotificationsIcon sx={{ fontSize: 18 }} /></IconButton>
          <IconButton size="small" sx={iconBtnSx}><HistoryIcon sx={{ fontSize: 18 }} /></IconButton>
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1,
            px: 1.5, py: 0.6, borderRadius: 1.5,
            border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
            bgcolor: getLimeAlpha(isDark, 0.04),
            transition: 'all 0.2s',
            '&:hover': { borderColor: 'primary.main', boxShadow: `0 0 12px ${getLimeAlpha(isDark, 0.1)}` },
          }}>
            <Avatar sx={{ width: 26, height: 26, bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white', fontSize: '0.65rem', fontWeight: 900, fontFamily: FONT }}>
              {activeClient?.fullName?.charAt(0).toUpperCase() || 'MJ'}
            </Avatar>
            <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5, fontSize: '0.7rem' }}>
              {activeClient?.fullName || 'Marcus Jensen'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>
            Clients / {activeClient?.fullName || 'Marcus Jensen'} / Check-in Review
          </SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.checkins.peak_phase')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            sx={{
              fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
              borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary',
              '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) },
            }}
          >
            {t('coach.checkins.prev_week')}
          </Button>
          <Button
            variant="contained"
            endIcon={isRTL ? <ChevronLeft /> : <ChevronRight />}
            sx={{
              bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
              fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
              borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
              '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
            }}
          >
            {t('coach.checkins.submit')}
          </Button>
        </Box>
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '360px 1fr' }, gap: 3, mb: 3 }}>

        {/* Left Column */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          {/* Weekly Feedback */}
          <Box sx={{
            ...getGlowStripe(isDark), p: 2.5,
            border: '1px solid', borderColor: 'divider', borderRadius: 3,
            bgcolor: 'background.paper', transition: 'border-color 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
              <SectionLabel sx={{ mb: 0 }}>{t('coach.checkins.weekly_feedback')}</SectionLabel>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, fontFamily: FONT, fontSize: '0.6rem' }}>
                {latestScore?.weekStartDate
                  ? new Date(latestScore.weekStartDate).toLocaleDateString()
                  : 'Submitted: Oct 24, 08:30 AM'}
              </Typography>
            </Box>

            {isLoadingLogs
              ? [0, 1].map((i) => (
                  <Box key={i} sx={{ mb: 3 }}>
                    <Skeleton variant="text" width="80%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    <Skeleton variant="rounded" height={4} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 2 }} />
                  </Box>
                ))
              : feedbackItems.map((item, i) => (
                  <Box key={i} sx={{ mb: i === 0 ? 3 : 0 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT, letterSpacing: 1 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: getAccentColor(isDark) }}>
                        {item.value}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.percent}
                      sx={{
                        height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)',
                        '& .MuiLinearProgress-bar': { bgcolor: getAccentColor(isDark), borderRadius: 2, boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.4)}` },
                      }}
                    />
                  </Box>
                ))
            }

            <Box sx={{ mt: 2.5 }}>
              <SectionLabel>{t('coach.checkins.notes')}</SectionLabel>
              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
                <Typography variant="body2" sx={{ fontStyle: 'italic', lineHeight: 1.8, opacity: 0.75, fontSize: '0.82rem' }}>
                  {clientLogs?.qualitativeNotes || '"Felt extremely strong during the RPE 9 deadlift session. Sleep was slightly disrupted on Wednesday, but recovery seems to be catching up."'}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Weight Updates */}
          <Box sx={{
            ...getGlowStripe(isDark), p: 2.5,
            border: '1px solid', borderColor: 'divider', borderRadius: 3,
            bgcolor: 'background.paper', transition: 'border-color 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <SectionLabel sx={{ mb: 0.5 }}>{t('coach.checkins.weight_updates')}</SectionLabel>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.6rem', letterSpacing: 1 }}>
                  {t('coach.checkins.last_7_days')}
                </Typography>
              </Box>
              <Chip
                icon={<TrendingDown sx={{ fontSize: 12, color: 'inherit !important' }} />}
                label="-1.2 lb vs LW"
                size="small"
                sx={{ bgcolor: 'rgba(5,150,105,0.1)', color: '#059669', fontWeight: 800, fontSize: '0.6rem', fontFamily: FONT, borderRadius: 1, height: 20 }}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 100, px: 1 }}>
              {weightData.map((d, i) => (
                <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, flex: 1 }}>
                  <Box sx={{
                    width: '70%',
                    height: (d.val - 180) * 10,
                    bgcolor: d.active ? getAccentColor(isDark) : 'rgba(255,255,255,0.06)',
                    borderRadius: '3px 3px 0 0',
                    position: 'relative',
                    boxShadow: d.active ? `0 0 10px ${getLimeAlpha(isDark, 0.4)}` : 'none',
                    transition: 'background 0.2s',
                  }}>
                    {d.active && (
                      <Box sx={{
                        position: 'absolute', top: -22, left: '50%', transform: 'translateX(-50%)',
                        bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white',
                        px: 0.8, py: 0.2, borderRadius: 0.5, fontSize: '0.55rem', fontWeight: 900, fontFamily: FONT, whiteSpace: 'nowrap',
                      }}>
                        {d.val}
                      </Box>
                    )}
                  </Box>
                  <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, color: d.active ? getAccentColor(isDark) : 'text.disabled', fontFamily: FONT }}>
                    {d.day}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Right: Progress Photos */}
        <Box sx={{
          ...getGlowStripe(isDark), p: 2.5,
          border: '1px solid', borderColor: 'divider', borderRadius: 3,
          bgcolor: 'background.paper', transition: 'border-color 0.3s',
          '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <SectionLabel sx={{ mb: 0 }}>{t('coach.checkins.photos')}</SectionLabel>
            <Box sx={{ display: 'flex', bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 1.5, p: 0.5, gap: 0.5 }}>
              {[t('coach.checkins.front'), t('coach.checkins.side'), t('coach.checkins.back')].map((view, i) => (
                <Button
                  key={i}
                  size="small"
                  sx={{
                    fontSize: '0.6rem', fontWeight: 900, fontFamily: FONT, letterSpacing: 1, minWidth: 50,
                    color: i === 0 ? getAccentColor(isDark) : 'text.disabled',
                    bgcolor: i === 0 ? getLimeAlpha(isDark, 0.08) : 'transparent',
                    borderRadius: 1,
                    border: i === 0 ? `1px solid ${getLimeAlpha(isDark, 0.2)}` : '1px solid transparent',
                    '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) },
                  }}
                >
                  {view}
                </Button>
              ))}
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, height: 420 }}>
            <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', bgcolor: 'rgba(255,255,255,0.03)' }}>
              <Box component="img" src="https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?auto=format&fit=crop&q=80&w=400" sx={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
              <Chip label={t('coach.checkins.week_11')} size="small" sx={{ position: 'absolute', top: 12, left: 12, bgcolor: 'rgba(0,0,0,0.7)', color: 'white', fontWeight: 900, fontSize: '0.6rem', fontFamily: FONT, borderRadius: 1 }} />
            </Box>
            <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', border: `2px solid ${getAccentColor(isDark)}`, boxShadow: `0 0 20px ${getLimeAlpha(isDark, 0.15)}` }}>
              <Box component="img" src="https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?auto=format&fit=crop&q=80&w=400" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <Chip label={t('coach.checkins.week_12')} size="small" sx={{ position: 'absolute', top: 12, left: 12, bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontSize: '0.6rem', fontFamily: FONT, borderRadius: 1 }} />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ── Coach Feedback ── */}
      <Box sx={{
        ...getGlowStripe(isDark),
        border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
        borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper',
        transition: 'border-color 0.3s',
        '&:hover': { borderColor: getLimeAlpha(isDark, 0.35) },
      }}>
        <Box sx={{ p: 2, bgcolor: getLimeAlpha(isDark, 0.03), borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 0.7, bgcolor: getAccentColor(isDark), borderRadius: 1.5, display: 'flex' }}>
            <Send sx={{ fontSize: 14, color: isDark ? '#0A0A0A' : 'white', transform: 'rotate(-45deg)' }} />
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 1, fontSize: '0.82rem' }}>
            {t('coach.checkins.feedback_response')}
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Provide specific feedback on the progress photos, weight trends, and adjustments for Week 13..."
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                fontSize: '0.85rem', fontWeight: 500,
                '& fieldset': { borderColor: 'rgba(255,255,255,0.07)' },
                '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.25) },
                '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark), boxShadow: `0 0 0 3px ${getLimeAlpha(isDark, 0.08)}` },
              },
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton size="small" sx={iconBtnSx}><AttachFile sx={{ fontSize: 16 }} /></IconButton>
              <IconButton size="small" sx={iconBtnSx}><Mic sx={{ fontSize: 16 }} /></IconButton>
            </Box>
            <Button
              variant="contained"
              disabled={isSubmitting || !feedback.trim()}
              onClick={handleSendResponse}
              sx={{
                bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
                fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
                borderRadius: 1.5, px: 3,
                boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
                '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
              }}
            >
              {isSubmitting ? '...' : t('coach.checkins.send_response')}
            </Button>
          </Box>
          <Box sx={{ mt: 2, display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <FormControlLabel
              control={<Checkbox size="small" checked={updateNutrition} onChange={(e) => setUpdateNutrition(e.target.checked)} sx={{ color: 'text.disabled', '&.Mui-checked': { color: getAccentColor(isDark) } }} />}
              label={<Typography variant="caption" sx={{ fontWeight: 700, fontFamily: FONT, fontSize: '0.7rem' }}>{t('coach.checkins.update_nutrition')}</Typography>}
            />
            <FormControlLabel
              control={<Checkbox size="small" checked={scheduleCall} onChange={(e) => setScheduleCall(e.target.checked)} sx={{ color: 'text.disabled', '&.Mui-checked': { color: getAccentColor(isDark) } }} />}
              label={<Typography variant="caption" sx={{ fontWeight: 700, fontFamily: FONT, fontSize: '0.7rem' }}>{t('coach.checkins.schedule_call')}</Typography>}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CheckIns;