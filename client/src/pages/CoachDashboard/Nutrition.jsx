import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Paper,
  Chip,
  LinearProgress,
  IconButton,
  Avatar,
  useTheme,
  TextField
} from '@mui/material';
import {
  Save as SaveIcon,
  CheckCircle as PublishIcon,
  Add as AddIcon,
  MoreVert as MoreIcon,
  WaterDrop as WaterIcon,
  Edit as EditIcon,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
  Link as LinkIcon,
  History as HistoryIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';

const Nutrition = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();

  const macros = [
    { label: 'Protein', sub: 'GROWTH & REPAIR', value: '220g', ratio: '31% Ratio', color: 'primary.main' },
    { label: 'Carbohydrates', sub: 'PERFORMANCE FUEL', value: '310g', ratio: '44% Ratio', color: 'text.secondary' },
    { label: 'Fats', sub: 'HORMONAL SUPPORT', value: '80g', ratio: '25% Ratio', color: 'text.primary' }
  ];

  const meals = [
    { num: 1, name: 'Early Morning Wake-up', time: '07:00 AM', tag: 'High Protein', sources: [{ label: 'PROTEIN SOURCE', val: 'Whey Isolate (40g)' }, { label: 'CARB SOURCE', val: 'Oatmeal (60g)' }, { label: 'ADD-ONS', val: 'Blueberries (50g)' }] },
    { num: 2, name: 'Performance Window', time: '10:30 AM', tag: 'High GI Carbs', special: 'Intra-Workout Protocol', sources: [{ label: 'FUEL SOURCE', val: 'Cyclic Dextrin + EAAs Complex', full: true }] },
    { num: 3, name: 'Post-Workout Re-feed', time: '12:30 PM', tag: 'Moderate Fats', sources: [{ label: 'PROTEIN SOURCE', val: 'Chicken Breast (200g)' }, { label: 'CARB SOURCE', val: 'Jasmine Rice (250g)' }, { label: 'VEGETABLES', val: 'Asparagus (100g)' }] }
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>

      {/* Main Grid Content */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' },
        gap: 0,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 5,
        overflow: 'hidden',
        bgcolor: 'background.paper'
      }}>
        {/* Left Column: Macro & Micro Stats */}
        <Box sx={{ borderRight: `1px solid ${theme.palette.divider}`, p: 4, bgcolor: 'background.paper' }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 1, letterSpacing: -0.5 }}>{t('daily_target')}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 4 }}>{t('macro_cycle')}</Typography>

          <Box sx={{ mb: 5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', letterSpacing: 1 }}>{t('calories')}</Typography>
              <Typography variant="h3" sx={{ fontWeight: 900, letterSpacing: -1 }}>2,850 kcal</Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={100}
              sx={{
                height: 10,
                borderRadius: 5,
                bgcolor: 'action.hover',
                '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' }
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mb: 6 }}>
            {macros.map((macro, i) => (
              <Card key={i} sx={{
                p: 2.5,
                borderRadius: 4,
                bgcolor: 'background.default',
                boxShadow: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                border: `1px solid ${theme.palette.divider}`
              }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: macro.color }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, fontSize: '0.8rem' }}>{macro.label.toUpperCase()}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: 10 }}>{macro.sub}</Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>{macro.value}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, fontSize: 10 }}>{macro.ratio}</Typography>
                </Box>
              </Card>
            ))}
          </Box>

          <Card sx={{
            borderRadius: 5,
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#0f172a',
            color: 'white',
            boxShadow: 'none',
            border: 'none'
          }}>
            <CardContent sx={{ p: 3.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main', letterSpacing: 0.5 }}>{t('micronutrients')}</Typography>
                <WaterIcon sx={{ color: 'primary.main', fontSize: 18 }} />
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.6, fontWeight: 800, display: 'block', mb: 1 }}>{t('water')}</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>4.5L</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.6, fontWeight: 800, display: 'block', mb: 1 }}>{t('sodium')}</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900 }}>2.3g</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Right Column: Meal Builder & Notes */}
        <Box sx={{ p: 4, bgcolor: 'background.default' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -1 }}>{t('meal_plan_structure')}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>{t('defining_physiological_demand')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" sx={{ borderRadius: 3, fontWeight: 800, px: 3, border: `1.5px solid ${theme.palette.divider}`, color: 'text.primary' }}>{t('save_draft')}</Button>
              <Button variant="contained" startIcon={<PublishIcon />} sx={{ borderRadius: 3, fontWeight: 900, px: 3, gap: isRTL ? 3 : 1, bgcolor: 'primary.main', color: 'primary.contrastText', boxShadow: `0 8px 20px ${theme.palette.primary.main}40` }}>{t('deploy_plan')}</Button>
            </Box>
          </Box>

          <Paper sx={{ p: 0, borderRadius: 5, border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper', overflow: 'hidden', mb: 4 }}>
            <Box sx={{ p: 3, bgcolor: 'background.default', borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>{t('meals_structure_builder')}</Typography>
              <Button size="small" startIcon={<AddIcon />} sx={{ color: 'primary.main', fontWeight: 900, gap: isRTL ? 3 : 1 }}>{t('add_meal_slot')}</Button>
            </Box>
            <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {meals.map((meal, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 3 }}>
                  <Avatar sx={{
                    bgcolor: i === 1 ? 'primary.main' : 'background.default',
                    color: i === 1 ? 'primary.contrastText' : 'text.primary',
                    border: `1px solid ${theme.palette.divider}`,
                    fontWeight: 900, width: 44, height: 44, fontSize: '1.1rem'
                  }}>{meal.num}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1 }}>{meal.name}</Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 1, alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>{meal.time}</Typography>
                          <Chip label={meal.tag} size="small" sx={{ height: 18, fontSize: 9, fontWeight: 900, bgcolor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', borderRadius: 1 }} />
                        </Box>
                      </Box>
                      <IconButton size="small"><MoreIcon /></IconButton>
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
                      {meal.sources.map((s, j) => (
                        <Paper key={j} variant="outlined" sx={{ p: 2, borderRadius: 3, border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.default', gridColumn: s.full ? 'span 3' : 'auto' }}>
                          <Typography variant="caption" sx={{ fontSize: 9, fontWeight: 900, color: 'text.secondary', display: 'block', mb: 1, letterSpacing: 0.5 }}>{s.label}</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.val}</Typography>
                        </Paper>
                      ))}
                    </Box>
                    {meal.special && (
                      <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', mt: 1, color: 'primary.main', fontWeight: 900, letterSpacing: 0.5 }}>{meal.special.toUpperCase()}</Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* Nutritional Notes */}
          <Paper sx={{ borderRadius: 5, border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper', overflow: 'hidden' }}>
            <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex', alignItems: 'center', gap: 2 }}>
              <EditIcon sx={{ fontSize: 18, color: 'text.secondary', ml: 1 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 900, flex: 1 }}>{t('coach_nutritional_notes')}</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton size="small"><FormatBold fontSize="small" /></IconButton>
                <IconButton size="small"><FormatItalic fontSize="small" /></IconButton>
                <IconButton size="small"><FormatListBulleted fontSize="small" /></IconButton>
                <IconButton size="small"><LinkIcon fontSize="small" /></IconButton>
              </Box>
            </Box>
            <Box sx={{ p: 4, bgcolor: 'background.default' }}>
              <Box sx={{ p: 3, borderRadius: 4, border: `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper', lineHeight: 1.8 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  <strong>Metabolic Strategy:</strong> This phase focuses on glycogen supercompensation during the peri-workout window.
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  <strong>Digestion Management:</strong> Monitor morning fasted weight for 3 days before requesting adjustments to the total calorie ceiling.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default Nutrition;
