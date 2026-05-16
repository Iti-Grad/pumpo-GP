import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  useTheme,
  Avatar,
  Divider,
  Paper
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  CheckCircle as PublishIcon,
  FitnessCenter,
  MoreVert as MoreIcon,
  History as HistoryIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
const Workouts = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();

  const exercises = [
    { name: 'Back Squat', target: 'Lower Body / Compound', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200' },
    { name: 'Bench Press', target: 'Upper Body / Push', img: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=200' },
    { name: 'Dumbbell Row', target: 'Upper Body / Pull', img: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&q=80&w=200' }
  ];

  const days = [
    {
      day: 'Monday',
      tag: 'Primary Session',
      workouts: [
        { name: 'Back Squat', technique: 'Tempo 3-1-0-1', stats: [{ label: 'Sets', val: '4' }, { label: 'Reps', val: '6-8' }, { label: 'Intensity (%)', val: '75%' }, { label: 'Rest (Min)', val: '3' }] },
        { name: 'Bulgarian Split Squat', technique: 'Unilateral Accessory', stats: [{ label: 'Sets', val: '3' }, { label: 'Reps', val: '10/ea' }, { label: 'RPE', val: '8' }, { label: 'Rest (Sec)', val: '90' }] }
      ]
    },
    {
      day: 'Tuesday',
      tag: 'Active Recovery',
      workouts: []
    },
    {
      day: 'Wednesday',
      tag: 'Push Volume',
      workouts: []
    }
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>

      {/* Main Grid Content */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '350px 1fr' },
        gap: 0,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 5,
        overflow: 'hidden',
        bgcolor: 'background.paper'
      }}>
        {/* Left Column: Exercise Library */}
        <Box sx={{ borderRight: `1px solid ${theme.palette.divider}`, p: 3, bgcolor: 'background.paper' }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 1.5, letterSpacing: -0.5 }}>{t('exercise_library')}</Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 4 }}>
            {['Strength', 'Hypertrophy', 'Mobility'].map((type, i) => (
              <Chip
                key={i}
                label={type}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: 10,
                  bgcolor: i === 0 ? 'text.primary' : 'action.hover',
                  color: i === 0 ? 'background.paper' : 'text.primary',
                  cursor: 'pointer'
                }}
              />
            ))}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {exercises.map((ex, i) => (
              <Card key={i} sx={{
                borderRadius: 4,
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: 'none',
                cursor: 'pointer',
                '&:hover': { border: `1px solid ${theme.palette.primary.main}` }
              }}>
                <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, '&:last-child': { pb: 2 } }}>
                  <Box component="img" src={ex.img} sx={{ width: 56, height: 56, borderRadius: 2.5, objectFit: 'cover' }} />
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>{ex.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{ex.target}</Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Right Column: Planner Area */}
        <Box sx={{ p: 4, bgcolor: 'background.default' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -1 }}>{t('weekly_periodization')}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>{t('macro_cycle')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<SaveIcon />}
                sx={{ fontWeight: 800, borderRadius: 3, border: `1.5px solid ${theme.palette.divider}`, color: 'text.primary', gap: 1 }}
              >
                {t('save_as_template')}
              </Button>
              <Button
                variant="contained"
                startIcon={<PublishIcon />}
                sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 900, borderRadius: 3, px: 3, gap: 1 }}
              >
                {t('publish_plan')}
              </Button>
            </Box>
          </Box>

          {/* Daily Schedule Grid */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
            gap: 3
          }}>
            {days.map((session, i) => (
              <Paper key={i} sx={{
                p: 3,
                borderRadius: 5,
                bgcolor: 'background.paper',
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: 'none',
                minHeight: 500
              }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>{session.day}</Typography>
                  <Chip
                    label={session.tag}
                    size="small"
                    sx={{
                      fontSize: 9,
                      fontWeight: 900,
                      bgcolor: session.workouts.length ? 'rgba(198, 241, 53, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                      color: session.workouts.length ? 'primary.main' : '#3b82f6',
                      letterSpacing: 0.5
                    }}
                  />
                </Box>

                {session.workouts.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {session.workouts.map((w, j) => (
                      <Card key={j} sx={{
                        p: 2,
                        borderRadius: 4,
                        boxShadow: 'none',
                        border: `1px solid ${theme.palette.divider}`,
                        bgcolor: 'background.default'
                      }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>{w.name}</Typography>
                          <IconButton size="small" sx={{ color: 'error.main' }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2, fontWeight: 600 }}>{t('technique')}: {w.technique}</Typography>

                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
                          {w.stats.map((stat, k) => (
                            <Box key={k} sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                              <Typography variant="caption" sx={{ fontSize: 8, fontWeight: 800, display: 'block', opacity: 0.6, letterSpacing: 0.5 }}>{stat.label.toUpperCase()}</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 900 }}>{stat.val}</Typography>
                            </Box>
                          ))}
                        </Box>
                      </Card>
                    ))}
                    <Button
                      fullWidth
                      sx={{
                        border: `2px dashed ${theme.palette.divider}`,
                        borderRadius: 4,
                        py: 2,
                        color: 'text.secondary',
                        fontWeight: 800,
                        fontSize: 12,
                        textTransform: 'none',
                        '&:hover': { border: `2px dashed ${theme.palette.primary.main}`, bgcolor: 'transparent' }
                      }}
                    >
                      + {t('drop_exercise_here')}
                    </Button>
                  </Box>
                ) : (
                  <Box sx={{
                    height: 350,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    border: `2px dashed ${theme.palette.divider}`,
                    borderRadius: 5,
                    gap: 2
                  }}>
                    <FitnessCenter sx={{ fontSize: 48, opacity: 0.1 }} />
                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.secondary', opacity: 0.5 }}>{t('no_exercises_planned')}</Typography>
                    <Button
                      size="small"
                      sx={{
                        gap: 1,
                        fontWeight: 900,
                        color: 'primary.main',
                        '&:hover': { bgcolor: 'primary.main', color: 'primary.contrastText' }
                      }}
                    >
                      {t('add_session')}
                    </Button>
                  </Box>
                )}
              </Paper>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Workouts;
