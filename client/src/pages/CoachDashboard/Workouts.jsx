import { useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  useTheme,
  Paper,
  Skeleton,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Save as SaveIcon,
  CheckCircle as PublishIcon,
  FitnessCenter,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe, getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import useWorkoutsStore from '../../store/coach/workouts/workoutsStore';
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

const Workouts = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // ── store ──
  const workoutLogs = useWorkoutsStore((state) => state.workoutLogs);
  const isLoadingLogs = useWorkoutsStore((state) => state.isLoadingLogs);
  const fetchWorkoutLogs = useWorkoutsStore((state) => state.fetchWorkoutLogs);
  const deleteWorkoutLog = useWorkoutsStore((state) => state.deleteWorkoutLog);

  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);
  const activeClient = selectedClient || clients?.[0];

  // fetch on mount
  useEffect(() => {
    fetchWorkoutLogs({ userId: activeClient?._id || '' });
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── static exercise library — hardcoded for now ──
  const exercises = [
    { name: 'Back Squat', target: 'Lower Body / Compound', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200' },
    { name: 'Bench Press', target: 'Upper Body / Push', img: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=200' },
    { name: 'Dumbbell Row', target: 'Upper Body / Pull', img: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&q=80&w=200' },
  ];

  // ── map workout logs to days or fallback to hardcoded for now ──
  const days = workoutLogs.length > 0
    ? workoutLogs.slice(0, 3).map((log) => ({
        _id: log._id,
        day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'long' }),
        tag: log.overallNotes || 'Session',
        workouts: (log.exercises || []).map((ex) => ({
          _id: log._id,
          name: ex.exerciseName,
          technique: ex.notes || '—',
          stats: [
            { label: 'Sets', val: String(ex.sets || '—') },
            { label: 'Reps', val: String(ex.reps || '—') },
            { label: 'Weight', val: ex.weight ? `${ex.weight}kg` : '—' },
            { label: 'RPE', val: String(ex.rpe || '—') },
          ],
        })),
      }))
    : [
        {
          day: 'Monday', tag: 'Primary Session',
          workouts: [
            { name: 'Back Squat', technique: 'Tempo 3-1-0-1', stats: [{ label: 'Sets', val: '4' }, { label: 'Reps', val: '6-8' }, { label: 'Intensity (%)', val: '75%' }, { label: 'Rest (Min)', val: '3' }] },
            { name: 'Bulgarian Split Squat', technique: 'Unilateral Accessory', stats: [{ label: 'Sets', val: '3' }, { label: 'Reps', val: '10/ea' }, { label: 'RPE', val: '8' }, { label: 'Rest (Sec)', val: '90' }] },
          ],
        },
        { day: 'Tuesday', tag: 'Active Recovery', workouts: [] },
        { day: 'Wednesday', tag: 'Push Volume', workouts: [] },
      ];


  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>Coach Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.workouts.periodization')}
          </Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5, fontFamily: FONT, letterSpacing: 0.5 }}>
            {t('coach.workouts.macro_cycle')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            sx={{
              fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
              borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary',
              '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) },
            }}
          >
            {t('coach.workouts.save_template')}
          </Button>
          <Button
            variant="contained"
            startIcon={<PublishIcon />}
            sx={{
              bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
              fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
              borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
              '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
            }}
          >
            {t('coach.workouts.publish_plan')}
          </Button>
        </Box>
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '300px 1fr' }, gap: 0, border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>

        {/* Left: Exercise Library */}
        <Box sx={{ ...getGlowStripe(isDark), borderRight: '1px solid', borderColor: 'divider', p: 3, bgcolor: 'background.paper' }}>
          <SectionLabel>{t('coach.workouts.library')}</SectionLabel>

          <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
            {[t('coach.workouts.strength'), t('coach.workouts.hypertrophy'), t('coach.workouts.mobility')].map((type, i) => (
              <Chip
                key={i}
                label={type}
                size="small"
                sx={{
                  fontWeight: 800, fontSize: '0.62rem', fontFamily: FONT, letterSpacing: 1, borderRadius: 1,
                  bgcolor: i === 0 ? getAccentColor(isDark) : 'rgba(255,255,255,0.05)',
                  color: i === 0 ? '#0A0A0A' : 'text.secondary',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: i === 0 ? getAccentColor(isDark) : getLimeAlpha(isDark, 0.08), color: i === 0 ? '#0A0A0A' : 'primary.main' },
                }}
              />
            ))}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {exercises.map((ex, i) => (
              <Box
                key={i}
                sx={{
                  ...getGlowStripe(isDark),
                  display: 'flex', alignItems: 'center', gap: 1.5,
                  p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                  cursor: 'pointer', transition: 'all 0.2s',
                  '&:hover': { borderColor: getLimeAlpha(isDark, 0.3), bgcolor: getLimeAlpha(isDark, 0.03), boxShadow: `0 0 16px ${getLimeAlpha(isDark, 0.06)}` },
                }}
              >
                <Box component="img" src={ex.img} sx={{ width: 48, height: 48, borderRadius: 1.5, objectFit: 'cover' }} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.8rem', lineHeight: 1.2 }}>{ex.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT }}>{ex.target}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right: Planner */}
        <Box sx={{ p: 3, bgcolor: 'background.default' }}>
          {isLoadingLogs ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' }, gap: 2.5 }}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} variant="rounded" height={460} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />
              ))}
            </Box>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' }, gap: 2.5 }}>
              {days.map((session, i) => (
                <Paper
                  key={session._id || i}
                  sx={{
                    ...getGlowStripe(isDark),
                    p: 2.5, borderRadius: 3, bgcolor: 'background.paper',
                    border: '1px solid', borderColor: 'divider',
                    boxShadow: 'none', minHeight: 460,
                    transition: 'border-color 0.3s',
                    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5 }}>
                      {session.day.toUpperCase()}
                    </Typography>
                    <Chip
                      label={session.tag}
                      size="small"
                      sx={{
                        fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5, borderRadius: 1,
                        bgcolor: session.workouts.length ? getLimeAlpha(isDark, 0.1) : 'rgba(59,130,246,0.1)',
                        color: session.workouts.length ? getAccentColor(isDark) : '#3b82f6',
                      }}
                    />
                  </Box>

                  {session.workouts.length > 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {session.workouts.map((w, j) => (
                        <Box
                          key={w._id || j}
                          sx={{
                            ...getGlowStripe(isDark),
                            p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                            bgcolor: 'background.default', transition: 'border-color 0.2s',
                            '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.8rem' }}>{w.name}</Typography>
                            <IconButton
                              size="small"
                              sx={{ color: 'error.main', p: 0.3 }}
                              onClick={() => w._id && deleteWorkoutLog(w._id)}
                            >
                              <DeleteIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Box>
                          <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 1.5, fontFamily: FONT, fontSize: '0.62rem', letterSpacing: 0.5 }}>
                            {t('coach.workouts.technique')}: {w.technique}
                          </Typography>
                          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 1 }}>
                            {w.stats.map((stat, k) => (
                              <Box key={k} sx={{ p: 1, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, textAlign: 'center' }}>
                                <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, display: 'block', color: 'text.disabled', letterSpacing: 1, fontFamily: FONT }}>
                                  {stat.label.toUpperCase()}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 900, fontFamily: FONT }}>{stat.val}</Typography>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      ))}
                      <Button
                        fullWidth
                        sx={{
                          border: '2px dashed', borderColor: 'divider', borderRadius: 2, py: 1.5,
                          color: 'text.disabled', fontWeight: 800, fontFamily: FONT, fontSize: '0.72rem', letterSpacing: 1,
                          '&:hover': { borderColor: getAccentColor(isDark), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.03) },
                        }}
                      >
                        {t('coach.workouts.drop_exercise')}
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{
                      height: 340, display: 'flex', flexDirection: 'column',
                      justifyContent: 'center', alignItems: 'center',
                      border: '2px dashed', borderColor: 'divider', borderRadius: 2, gap: 2,
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: getLimeAlpha(isDark, 0.3) },
                    }}>
                      <FitnessCenter sx={{ fontSize: 40, opacity: 0.08 }} />
                      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.65rem' }}>
                        {t('coach.workouts.no_exercises')}
                      </Typography>
                      <Button
                        size="small"
                        sx={{
                          fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem',
                          color: getAccentColor(isDark), border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
                          borderRadius: 1.5, px: 2,
                          '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) },
                        }}
                      >
                        {t('coach.workouts.add_session')}
                      </Button>
                    </Box>
                  )}
                </Paper>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Workouts;