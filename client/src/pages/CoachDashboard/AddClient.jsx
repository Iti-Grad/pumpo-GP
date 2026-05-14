import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Avatar,
  useTheme,
  InputAdornment,
  Select,
  MenuItem,
  LinearProgress
} from '@mui/material';
import { PhotoCamera, InfoOutlined, FitnessCenter, WaterDrop, Bolt, Spa } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

const AddClient = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [goal, setGoal] = useState('fat-loss');

  const goals = [
    { id: 'muscle-gain', label: t('coach.onboarding.goal_muscle_gain'), icon: <FitnessCenter /> },
    { id: 'fat-loss', label: t('coach.onboarding.goal_fat_loss'), icon: <WaterDrop /> },
    { id: 'performance', label: t('coach.onboarding.goal_performance'), icon: <Bolt /> },
    { id: 'wellness', label: t('coach.onboarding.goal_wellness'), icon: <Spa /> },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Page Title */}
      <Box sx={{ mb: 4, textAlign: isRTL ? 'right' : 'left' }}>
        <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -1, color: 'primary.main', mb: 0.5 }}>
          {t('coach.onboarding.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          {t('coach.onboarding.subtitle')}
        </Typography>
      </Box>

      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
        gap: 4,
        maxWidth: 1250,
        mx: 'auto'
      }}>
        {/* Left Column */}
        <Box>
          {/* Personal Information */}
          <Card sx={{ borderRadius: 5, mb: 4, boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                <Box sx={{ width: 6, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5 }}>{t('coach.onboarding.personal_info')}</Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.full_name')}</Typography>
                  <TextField fullWidth placeholder="e.g. Johnathan Smith" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.email')}</Typography>
                  <TextField fullWidth placeholder="john@example.com" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.phone')}</Typography>
                  <TextField fullWidth placeholder="+1 (555) 000-0000" variant="outlined" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.photo')}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'background.default', color: 'text.secondary', border: `2px dashed ${theme.palette.divider}`, width: 56, height: 56 }}>
                      <PhotoCamera />
                    </Avatar>
                    <Button variant="outlined" size="small" sx={{ borderRadius: 2.5, textTransform: 'none', px: 3, fontWeight: 700, borderColor: 'primary.main', color: 'primary.main' }}>
                      {t('coach.onboarding.upload')}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Initial Body Metrics */}
          <Card sx={{ borderRadius: 5, mb: 4, boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                <Box sx={{ width: 6, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5 }}>{t('coach.onboarding.metrics')}</Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.weight')}</Typography>
                  <TextField
                    fullWidth
                    defaultValue="00.0"
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography variant="caption" sx={{ fontWeight: 900 }}>KG</Typography></InputAdornment> }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.height')}</Typography>
                  <TextField
                    fullWidth
                    defaultValue="000"
                    InputProps={{ endAdornment: <InputAdornment position="end"><Typography variant="caption" sx={{ fontWeight: 900 }}>CM</Typography></InputAdornment> }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.age')}</Typography>
                  <TextField fullWidth defaultValue="25" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }} />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.body_fat')}</Typography>
                  <TextField fullWidth defaultValue="15.0" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.default' }, '& input': { textAlign: isRTL ? 'right' : 'left' } }} />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Program & Assignment */}
          <Card sx={{ borderRadius: 5, mb: 4, boxShadow: 'none', border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                <Box sx={{ width: 6, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5 }}>{t('coach.onboarding.program')}</Typography>
              </Box>

              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.workout_template')}</Typography>
                  <Select fullWidth defaultValue="" displayEmpty sx={{ borderRadius: 3, bgcolor: 'background.default', textAlign: isRTL ? 'right' : 'left' }}>
                    <MenuItem value="" disabled><Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>{t('coach.onboarding.select_program')}</Typography></MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.meal_tier')}</Typography>
                  <Select fullWidth defaultValue="" displayEmpty sx={{ borderRadius: 3, bgcolor: 'background.default', textAlign: isRTL ? 'right' : 'left' }}>
                    <MenuItem value="" disabled><Typography color="text.secondary" variant="body2" sx={{ fontWeight: 600 }}>{t('coach.onboarding.select_tier')}</Typography></MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.frequency')}</Typography>
                  <Select fullWidth defaultValue="4" sx={{ borderRadius: 3, bgcolor: 'background.default', textAlign: isRTL ? 'right' : 'left' }}>
                    <MenuItem value="4" sx={{ fontWeight: 600 }}>4 {t('coach.onboarding.days_per_week')}</MenuItem>
                  </Select>
                </Grid>
              </Grid>

              <Typography variant="caption" sx={{ fontWeight: 800, mb: 2, display: 'block', color: 'text.secondary', letterSpacing: isRTL ? 0 : 1, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.goal')}</Typography>
              <Grid container spacing={2}>
                {goals.map((g) => (
                  <Grid item xs={6} sm={3} key={g.id}>
                    <Box
                      onClick={() => setGoal(g.id)}
                      sx={{
                        p: 3,
                        borderRadius: 4,
                        border: '2px solid',
                        borderColor: goal === g.id ? 'primary.main' : theme.palette.divider,
                        bgcolor: goal === g.id ? (theme.palette.mode === 'dark' ? 'rgba(198, 241, 53, 0.05)' : 'rgba(198, 241, 53, 0.1)') : 'background.default',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        '&:hover': { borderColor: 'primary.main' }
                      }}
                    >
                      <Box sx={{ color: goal === g.id ? 'primary.main' : 'text.secondary' }}>
                        {React.cloneElement(g.icon, { fontSize: 'medium' })}
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.75rem', textAlign: 'center' }}>{g.label.toUpperCase()}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', mt: 6 }}>
            <Button variant="outlined" sx={{ borderRadius: 3, py: 1.5, px: 4, fontWeight: 800, borderColor: theme.palette.divider, color: 'text.primary', textTransform: 'none', letterSpacing: 0.5 }}>
              {t('coach.onboarding.save_draft')}
            </Button>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="text"
                onClick={() => navigate(-1)}
                sx={{ borderRadius: 3, py: 1.5, px: 4, fontWeight: 800, bgcolor: 'action.hover', color: 'text.primary', textTransform: 'none' }}
              >
                {t('coach.onboarding.back')}
              </Button>
              <Button variant="contained" sx={{ borderRadius: 3, py: 1.5, px: 4, fontWeight: 900, bgcolor: 'primary.main', color: 'primary.contrastText', boxShadow: `0 8px 20px ${theme.palette.primary.main}40`, '&:hover': { bgcolor: 'primary.dark' }, textTransform: 'none' }}>
                {t('coach.onboarding.next')}
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Right Column (Insights) */}
        <Box sx={{ order: isRTL ? 1 : 2 }}>
          <Card sx={{
            borderRadius: 5,
            mb: 4,
            bgcolor: theme.palette.mode === 'light' ? 'grey.900' : 'grey.100',
            color: theme.palette.mode === 'light' ? 'common.white' : 'common.black',
            border: 'none',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: theme.palette.mode === 'light' ? '0 20px 40px rgba(0,0,0,0.2)' : '0 10px 30px rgba(0,0,0,0.05)'
          }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="caption" sx={{ opacity: 0.6, fontWeight: 800, letterSpacing: 1.5, textAlign: isRTL ? 'right' : 'left', display: 'block' }}>{t('coach.onboarding.bmi')}</Typography>
              <Typography variant="h2" sx={{ fontWeight: 900, my: 2, color: 'primary.main' }}>--.-</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8, lineHeight: 1.8, fontSize: '0.85rem', textAlign: isRTL ? 'right' : 'left' }}>
                {t('coach.onboarding.bmi_description')}
              </Typography>
              <Box sx={{ mt: 6, pt: 3, borderTop: `1px solid ${theme.palette.mode === 'light' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <InfoOutlined sx={{ fontSize: 18, color: 'primary.main' }} />
                <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: isRTL ? 0 : 1 }}>{t('coach.onboarding.consult_medical')}</Typography>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, boxShadow: 'none', bgcolor: 'background.paper' }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.3, textAlign: isRTL ? 'right' : 'left' }}>{t('coach.onboarding.tip')}</Typography>
                <Bolt sx={{ color: 'primary.main', fontSize: 18 }} />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8, fontSize: '0.85rem', textAlign: isRTL ? 'right' : 'left' }}>
                {t('coach.onboarding.tip_description')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <LinearProgress variant="determinate" value={33} sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' } }} />
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 900 }}>33%</Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default AddClient;
