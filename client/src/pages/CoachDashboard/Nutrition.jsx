import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  LinearProgress,
  IconButton,
  Avatar,
  useTheme,
  Skeleton,
  TextField,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as PublishIcon,
  Add as AddIcon,
  MoreVert as MoreIcon,
  WaterDrop as WaterIcon,
  Edit as EditIcon,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
  Link as LinkIcon,
  Check as CheckIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';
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

// ── Inline editable field ──
const InlineEditField = ({ value, unit, onSave, isDark, typographyProps = {}, inputWidth = 80 }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  if (editing) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TextField
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          size="small"
          variant="outlined"
          sx={{
            width: inputWidth,
            '& .MuiOutlinedInput-root': {
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: typographyProps.fontSize || '1.2rem',
              height: 36,
              '& fieldset': { borderColor: getAccentColor(isDark) },
              '&:hover fieldset': { borderColor: getAccentColor(isDark) },
              '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
            },
            '& input': { p: '6px 8px', color: 'text.primary' },
          }}
        />
        {unit && (
          <Typography variant="caption" sx={{ opacity: 0.5, fontFamily: FONT, fontWeight: 700 }}>
            {unit}
          </Typography>
        )}
        <Tooltip title="Save">
          <IconButton size="small" onClick={handleSave} sx={{ color: getAccentColor(isDark), p: 0.4 }}>
            <CheckIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Cancel">
          <IconButton size="small" onClick={handleCancel} sx={{ color: 'text.disabled', p: 0.4 }}>
            <CloseIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Tooltip title="Click to edit">
      <Box
        onClick={() => setEditing(true)}
        sx={{
          display: 'inline-flex', alignItems: 'baseline', gap: 0.5,
          cursor: 'pointer', borderRadius: 1,
          px: 0.5, mx: -0.5,
          transition: 'background 0.15s',
          '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) },
          '&:hover .edit-hint': { opacity: 1 },
        }}
      >
        <Typography {...typographyProps}>
          {value}
        </Typography>
        {unit && (
          <Typography variant="caption" sx={{ opacity: 0.5, fontFamily: FONT, fontWeight: 700, fontSize: typographyProps.fontSize ? `calc(${typographyProps.fontSize} * 0.55)` : '0.7rem' }}>
            {unit}
          </Typography>
        )}
        <EditIcon className="edit-hint" sx={{ fontSize: 11, color: getAccentColor(isDark), opacity: 0, transition: 'opacity 0.15s', ml: 0.5, mb: 0.2 }} />
      </Box>
    </Tooltip>
  );
};

const Nutrition = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // ── store ──
  const nutritionLogs = useNutritionStore((state) => state.nutritionLogs);
  const isLoadingLogs = useNutritionStore((state) => state.isLoadingLogs);
  const fetchNutritionLogs = useNutritionStore((state) => state.fetchNutritionLogs);

  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);
  const activeClient = selectedClient || clients?.[0];

  // fetch on mount
  useEffect(() => {
    fetchNutritionLogs({ userId: activeClient?._id || '' });
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const latestLog = nutritionLogs?.[0];

  // ── editable daily target state ──
  // ── base targets — API data takes priority over fallback ──
  const apiTargets = latestLog
    ? {
      calories: latestLog.totalCalories || 2850,
      protein: latestLog.protein || 220,
      carbs: latestLog.carbs || 310,
      fats: latestLog.fats || 80,
      water: latestLog.water || 4.5,
      sodium: latestLog.sodium || 2.3,
    }
  : null;

  const [overrides, setOverrides] = useState({});

  const targets = {
    calories: overrides.calories ?? apiTargets?.calories ?? 2850,
    protein: overrides.protein ?? apiTargets?.protein ?? 220,
    carbs: overrides.carbs ?? apiTargets?.carbs ?? 310,
    fats: overrides.fats ?? apiTargets?.fats ?? 80,
    water: overrides.water ?? apiTargets?.water ?? 4.5,
    sodium: overrides.sodium ?? apiTargets?.sodium ?? 2.3,
  };

  // ── update a single target field ──
  const updateTarget = (field, rawValue) => {
    const parsed = parseFloat(rawValue);
    if (isNaN(parsed)) return;
    setOverrides((prev) => ({ ...prev, [field]: parsed }));
    // TODO: call backend endpoint when ready
  };

  // ── compute macro ratios dynamically ──
  const totalCalFromMacros = targets.protein * 4 + targets.carbs * 4 + targets.fats * 9;
  const proteinRatio = totalCalFromMacros > 0 ? Math.round((targets.protein * 4 / totalCalFromMacros) * 100) : 31;
  const carbsRatio = totalCalFromMacros > 0 ? Math.round((targets.carbs * 4 / totalCalFromMacros) * 100) : 44;
  const fatsRatio = totalCalFromMacros > 0 ? Math.round((targets.fats * 9 / totalCalFromMacros) * 100) : 25;

  const macros = [
    {
      key: 'protein',
      label: t('coach.nutrition.protein'),
      sub: t('coach.nutrition.growth_repair'),
      value: targets.protein,
      unit: 'g',
      ratio: `${proteinRatio}%`,
      color: getAccentColor(isDark),
    },
    {
      key: 'carbs',
      label: t('coach.nutrition.carbohydrates'),
      sub: t('coach.nutrition.performance_fuel'),
      value: targets.carbs,
      unit: 'g',
      ratio: `${carbsRatio}%`,
      color: '#3b82f6',
    },
    {
      key: 'fats',
      label: t('coach.nutrition.fats'),
      sub: t('coach.nutrition.hormonal_support'),
      value: targets.fats,
      unit: 'g',
      ratio: `${fatsRatio}%`,
      color: '#f59e0b',
    },
  ];

  // ── meals — API fallback ──
  const meals = latestLog?.meals?.length > 0
    ? latestLog.meals.map((meal, i) => ({
        num: i + 1,
        name: meal.name || `Meal ${i + 1}`,
        time: meal.time || '—',
        tag: meal.tag || 'Balanced',
        special: meal.special || null,
        sources: meal.foods?.map((f) => ({
          label: f.type || 'SOURCE',
          val: `${f.name} (${f.amount}${f.unit || 'g'})`,
        })) || [],
      }))
    : [
        {
          num: 1, name: 'Early Morning Wake-up', time: '07:00 AM', tag: 'High Protein',
          sources: [
            { label: t('coach.nutrition.protein_source'), val: 'Whey Isolate (40g)' },
            { label: t('coach.nutrition.carb_source'), val: 'Oatmeal (60g)' },
            { label: t('coach.nutrition.addons'), val: 'Blueberries (50g)' },
          ],
        },
        {
          num: 2, name: 'Performance Window', time: '10:30 AM', tag: 'High GI Carbs', special: 'Intra-Workout Protocol',
          sources: [{ label: t('coach.nutrition.fuel_source'), val: 'Cyclic Dextrin + EAAs Complex', full: true }],
        },
        {
          num: 3, name: 'Post-Workout Re-feed', time: '12:30 PM', tag: 'Moderate Fats',
          sources: [
            { label: t('coach.nutrition.protein_source'), val: 'Chicken Breast (200g)' },
            { label: t('coach.nutrition.carb_source'), val: 'Jasmine Rice (250g)' },
            { label: 'VEGETABLES', val: 'Asparagus (100g)' },
          ],
        },
      ];

  const iconBtnSx = {
    border: '1px solid',
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 1.5,
    color: 'text.secondary',
    transition: 'all 0.2s',
    '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) },
  };

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>Coach Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.nutrition.meal_plan_structure')}
          </Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5, fontFamily: FONT, letterSpacing: 0.5 }}>
            {t('coach.nutrition.defining_physiological_demand')}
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
            {t('coach.nutrition.save_draft')}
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
            {t('coach.nutrition.deploy_plan')}
          </Button>
        </Box>
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '320px 1fr' }, gap: 0, border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', mb: 3 }}>

        {/* ── Left: Macros ── */}
        <Box sx={{ ...getGlowStripe(isDark), borderRight: '1px solid', borderColor: 'divider', p: 3, bgcolor: 'background.paper' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <SectionLabel sx={{ mb: 0 }}>{t('coach.nutrition.daily_target')}</SectionLabel>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.58rem', letterSpacing: 1 }}>
              CLICK ANY VALUE TO EDIT
            </Typography>
          </Box>

          {/* Calories */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 1.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontFamily: FONT, fontSize: '0.62rem' }}>
                {t('coach.nutrition.calories')}
              </Typography>
              {isLoadingLogs ? (
                <Skeleton variant="text" width={80} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
              ) : (
                <InlineEditField
                  value={String(targets.calories)}
                  unit="kcal"
                  isDark={isDark}
                  inputWidth={90}
                  onSave={(v) => updateTarget('calories', v)}
                  typographyProps={{
                    variant: 'h4',
                    sx: { fontWeight: 900, fontFamily: FONT, letterSpacing: -1, lineHeight: 1 },
                  }}
                />
              )}
            </Box>
            <LinearProgress
              variant="determinate"
              value={100}
              sx={{
                height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)',
                '& .MuiLinearProgress-bar': { bgcolor: getAccentColor(isDark), borderRadius: 2, boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.6)}` },
              }}
            />
          </Box>

          {/* Macros */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 4 }}>
            {isLoadingLogs
              ? [0, 1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={56} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />
                ))
              : macros.map((macro) => (
                  <Box
                    key={macro.key}
                    sx={{
                      ...getGlowStripe(isDark),
                      p: 1.5, borderRadius: 2,
                      bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      border: '1px solid', borderColor: 'divider',
                      display: 'flex', alignItems: 'center', gap: 1.5,
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: `${macro.color}40` },
                    }}
                  >
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: macro.color, boxShadow: `0 0 6px ${macro.color}80`, flexShrink: 0 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 900, fontSize: '0.72rem', fontFamily: FONT, letterSpacing: 0.5, display: 'block', lineHeight: 1.2 }}>
                        {macro.label.toUpperCase()}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>
                        {macro.sub}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <InlineEditField
                        value={String(macro.value)}
                        unit={macro.unit}
                        isDark={isDark}
                        inputWidth={60}
                        onSave={(v) => updateTarget(macro.key, v)}
                        typographyProps={{
                          variant: 'subtitle2',
                          sx: { fontWeight: 900, fontFamily: FONT, lineHeight: 1.2 },
                        }}
                      />
                      <Typography variant="caption" sx={{ color: macro.color, fontSize: '0.6rem', fontWeight: 700, fontFamily: FONT }}>
                        {macro.ratio}
                      </Typography>
                    </Box>
                  </Box>
                ))
            }
          </Box>

          {/* Micronutrients */}
          <Box sx={{
            ...getGlowStripe(isDark),
            p: 2.5, borderRadius: 2,
            bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
            border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
            color: 'white',
            transition: 'border-color 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.3) },
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: getAccentColor(isDark), letterSpacing: 1.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase' }}>
                {t('coach.nutrition.micronutrients')}
              </Typography>
              <WaterIcon sx={{ color: getAccentColor(isDark), fontSize: 16 }} />
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {[
                { key: 'water', label: t('coach.nutrition.water'), unit: 'L' },
                { key: 'sodium', label: t('coach.nutrition.sodium'), unit: 'g' },
              ].map((item) => (
                <Box key={item.key}>
                  <Typography variant="caption" sx={{ opacity: 0.5, fontWeight: 800, display: 'block', mb: 0.5, fontFamily: FONT, letterSpacing: 1, fontSize: '0.62rem' }}>
                    {item.label}
                  </Typography>
                  <InlineEditField
                    value={String(targets[item.key])}
                    unit={item.unit}
                    isDark={isDark}
                    inputWidth={60}
                    onSave={(v) => updateTarget(item.key, v)}
                    typographyProps={{
                      variant: 'h5',
                      sx: { fontWeight: 900, fontFamily: FONT, lineHeight: 1, color: 'white' },
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* ── Right: Meal Builder ── */}
        <Box sx={{ p: 3, bgcolor: 'background.default' }}>
          <Paper sx={{ ...getGlowStripe(isDark), p: 0, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden', mb: 3 }}>
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5 }}>
                {t('coach.nutrition.builder')}
              </Typography>
              <Button
                size="small"
                startIcon={<AddIcon />}
                sx={{
                  color: getAccentColor(isDark), fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem',
                  border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5,
                  '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) },
                }}
              >
                {t('coach.nutrition.add_meal')}
              </Button>
            </Box>

            <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {isLoadingLogs
                ? [0, 1, 2].map((i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 2 }}>
                      <Skeleton variant="circular" width={40} height={40} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      <Box sx={{ flex: 1 }}>
                        <Skeleton variant="text" width="40%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                        <Skeleton variant="rounded" height={60} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 2, mt: 1 }} />
                      </Box>
                    </Box>
                  ))
                : meals.map((meal, i) => (
                    <Box key={meal._id || i} sx={{ display: 'flex', gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: i === 1 ? getAccentColor(isDark) : 'rgba(255,255,255,0.04)',
                          color: i === 1 ? '#0A0A0A' : 'text.secondary',
                          border: '1px solid', borderColor: i === 1 ? getAccentColor(isDark) : 'divider',
                          fontWeight: 900, fontFamily: FONT, width: 40, height: 40, fontSize: '1rem', flexShrink: 0,
                        }}
                      >
                        {meal.num}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.3, lineHeight: 1 }}>{meal.name}</Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5, alignItems: 'center' }}>
                              <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, fontFamily: FONT, fontSize: '0.62rem' }}>{meal.time}</Typography>
                              <Chip label={meal.tag} size="small" sx={{ height: 16, fontSize: '0.55rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5, borderRadius: 1, bgcolor: 'rgba(59,130,246,0.1)', color: '#3b82f6' }} />
                            </Box>
                          </Box>
                          <IconButton size="small" sx={iconBtnSx}><MoreIcon sx={{ fontSize: 16 }} /></IconButton>
                        </Box>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: 1.5 }}>
                          {meal.sources.map((s, j) => (
                            <Box
                              key={j}
                              sx={{
                                p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                                bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                                gridColumn: s.full ? 'span 3' : 'auto',
                                transition: 'border-color 0.2s',
                                '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                              }}
                            >
                              <Typography variant="caption" sx={{ fontSize: '0.55rem', fontWeight: 800, color: 'text.disabled', display: 'block', mb: 0.5, letterSpacing: 1, fontFamily: FONT }}>
                                {s.label}
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.82rem', fontFamily: FONT }}>{s.val}</Typography>
                            </Box>
                          ))}
                        </Box>
                        {meal.special && (
                          <Typography variant="caption" sx={{ display: 'block', textAlign: isRTL ? 'left' : 'right', mt: 1, color: getAccentColor(isDark), fontWeight: 800, letterSpacing: 1, fontFamily: FONT, fontSize: '0.62rem' }}>
                            {meal.special.toUpperCase()}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  ))
              }
            </Box>
          </Paper>

          {/* Nutritional Notes */}
          <Paper sx={{ ...getGlowStripe(isDark), borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden' }}>
            <Box sx={{ p: 1.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <EditIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 900, flex: 1, fontFamily: FONT, letterSpacing: 0.5, fontSize: '0.82rem' }}>
                {t('coach.nutrition.coach_nutritional_notes')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {[<FormatBold />, <FormatItalic />, <FormatListBulleted />, <LinkIcon />].map((icon, i) => (
                  <IconButton key={i} size="small" sx={iconBtnSx}>
                    {React.cloneElement(icon, { sx: { fontSize: 14 } })}
                  </IconButton>
                ))}
              </Box>
            </Box>
            <Box sx={{ p: 3, bgcolor: 'background.default' }}>
              <Box sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', lineHeight: 1.8 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5, fontSize: '0.85rem' }}>
                  <strong>Metabolic Strategy:</strong> {latestLog?.metabolicStrategy || 'This phase focuses on glycogen supercompensation during the peri-workout window.'}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                  <strong>Digestion Management:</strong> {latestLog?.digestionNotes || 'Monitor morning fasted weight for 3 days before requesting adjustments to the total calorie ceiling.'}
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