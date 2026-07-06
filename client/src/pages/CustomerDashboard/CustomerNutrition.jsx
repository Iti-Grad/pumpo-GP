import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Skeleton,
  LinearProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  InputAdornment,
} from '@mui/material';
import {
  Restaurant as RestaurantIcon,
  WaterDrop as WaterDropIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  MenuBook as MenuBookIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import toast from 'react-hot-toast';
import {
  useCustomerNutritionLogs,
  useCustomerNutritionPlan,
  useIsLoadingCustomerNutrition,
  useIsLoadingNutritionPlan,
  useFetchNutritionLogs,
  useFetchNutritionPlan,
  useCreateNutritionLog,
  useUpdateNutritionLog,
  useDeleteNutritionLog,
} from '../../store/customer/nutrition/customerNutritionSelectors';

const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: FONT,
    fontSize: '0.9rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: FONT,
    fontSize: '0.8rem',
    letterSpacing: 1,
    '&.Mui-focused': { color: getAccentColor(isDark) },
  },
});

const MacroCell = ({ label, current, goal, color, isDark }) => {
  const percent = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  return (
    <Box sx={{ flex: 1, ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2, '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled' }}>
          {label}
        </Typography>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>
          {current}g / {goal}g
        </Typography>
      </Box>
      <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.8rem', color: 'text.primary', lineHeight: 1, mb: 1 }}>
        {Math.round(percent)}
        <Typography component="span" sx={{ fontSize: '0.9rem', color: 'text.disabled', ml: 0.5 }}>%</Typography>
      </Typography>
      <LinearProgress variant="determinate" value={percent} sx={{ height: 4, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.08), '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 2 } }} />
    </Box>
  );
};

const CaloriesRing = ({ consumed, goal, isDark }) => {
  const radius = 60;
  const stroke = 9;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const strokeDashoffset = circumference - progress * circumference;
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ position: 'relative', width: 140, height: 140, mx: 'auto' }}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={normalizedRadius} fill="none" stroke={getLimeAlpha(isDark, 0.08)} strokeWidth={stroke} />
        <circle cx="70" cy="70" r={normalizedRadius} fill="none" stroke={accent} strokeWidth={stroke} strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" transform="rotate(-90 70 70)" style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.6rem', color: 'text.primary', lineHeight: 1 }}>{consumed}</Typography>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1.5, textTransform: 'uppercase' }}>kcal</Typography>
        <Typography sx={{ fontFamily: FONT, fontSize: '0.6rem', color: 'text.disabled', mt: 0.5 }}>/ {goal}</Typography>
      </Box>
    </Box>
  );
};

const EMPTY_FORM = { mealName: '', totalCalories: 0, protein: 0, carbs: 0, fats: 0 };

const formatDayLabel = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
};

const CustomerNutrition = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const nutritionLogs      = useCustomerNutritionLogs();
  const nutritionPlan      = useCustomerNutritionPlan();
  const isLoading          = useIsLoadingCustomerNutrition();
  const isLoadingPlan      = useIsLoadingNutritionPlan();
  const fetchNutritionLogs = useFetchNutritionLogs();
  const fetchNutritionPlan = useFetchNutritionPlan();
  const createNutritionLog = useCreateNutritionLog();
  const updateNutritionLog = useUpdateNutritionLog();
  const deleteNutritionLog = useDeleteNutritionLog();

  const [modalOpen, setModalOpen]     = useState(false);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [isSaving, setIsSaving]       = useState(false);
  const [deletingId, setDeletingId]   = useState(null);
  const [editingLogId, setEditingLogId] = useState(null);
  const [addingWater, setAddingWater] = useState(false);
  const [customWater, setCustomWater] = useState('');
  const [waterOffset, setWaterOffset] = useState(0);

  useEffect(() => {
    fetchNutritionLogs();
    fetchNutritionPlan();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const today    = new Date().toDateString();
  const todayLog = nutritionLogs.find((log) => new Date(log.createdAt).toDateString() === today) || nutritionLogs[0] || null;

  const caloriesGoal = nutritionPlan?.targetCalories ?? todayLog?.targetCalories ?? 2500;
  const proteinGoal  = nutritionPlan?.targetProtein  ?? todayLog?.targetProtein  ?? 180;
  const carbsGoal    = nutritionPlan?.targetCarbs    ?? todayLog?.targetCarbs    ?? 300;
  const fatsGoal     = nutritionPlan?.targetFats     ?? todayLog?.targetFats     ?? 80;
  const waterGoal    = nutritionPlan?.targetWater    ?? todayLog?.targetWater    ?? 3;

  const todayLogs        = nutritionLogs.filter((log) => new Date(log.createdAt).toDateString() === today);
  const sumMeal          = (logs, field) => logs.reduce((sum, l) => sum + (l.meals?.reduce((a, m) => a + (m[field] || 0), 0) ?? 0), 0);
  const caloriesConsumed = todayLogs.reduce((sum, l) => sum + (l.totalDailyCalories ?? 0), 0);
  const proteinConsumed  = sumMeal(todayLogs, 'protein');
  const carbsConsumed    = sumMeal(todayLogs, 'carbs');
  const fatsConsumed     = sumMeal(todayLogs, 'fat');
  const waterConsumed    = todayLogs.reduce((sum, l) => sum + (l.water ?? 0), 0) + waterOffset;

  const handleOpen   = () => { setForm(EMPTY_FORM); setEditingLogId(null); setModalOpen(true); };
  const handleClose  = () => { setModalOpen(false); setForm(EMPTY_FORM); setEditingLogId(null); };
  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleOpenEdit = (log) => {
    const meal = log.meals?.[0] || {};
    setEditingLogId(log._id);
    setForm({
      mealName:      meal.mealName || '',
      totalCalories: log.totalDailyCalories != null ? String(log.totalDailyCalories) : '',
      protein:       meal.protein != null ? String(meal.protein) : '',
      carbs:         meal.carbs   != null ? String(meal.carbs)   : '',
      fats:          meal.fat     != null ? String(meal.fat)     : '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.mealName.trim()) { toast.error('Meal name is required'); return; }
    if (Number(form.totalCalories) < 0) { toast.error('Calories cannot be negative'); return; }
    if (Number(form.protein) < 0 || Number(form.carbs) < 0 || Number(form.fats) < 0) {
      toast.error('Macro values cannot be negative'); return;
    }
    setIsSaving(true);
    try {
      const cal = Number(form.totalCalories) || 0;
      const payload = {
        meals: [{
          mealName: form.mealName.trim(),
          calories: cal,
          protein:  Number(form.protein) || 0,
          carbs:    Number(form.carbs)   || 0,
          fat:      Number(form.fats)    || 0,
        }],
        totalDailyCalories: cal,
      };

      if (editingLogId) {
        await updateNutritionLog(editingLogId, payload);
        toast.success('Meal updated successfully');
      } else {
        await createNutritionLog(payload);
        toast.success('Meal logged successfully');
      }

      await fetchNutritionLogs();
      handleClose();
    } catch (err) {
      toast.error(err.message || 'Failed to save meal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddWater = async (amount) => {
    setWaterOffset((prev) => prev + amount);   // optimistic — bar updates instantly
    setAddingWater(true);
    try {
      await createNutritionLog({ meals: [], totalDailyCalories: 0, water: amount });
      await fetchNutritionLogs();
      const storeWater = todayLogs.reduce((s, l) => s + (l.water ?? 0), 0);
      if (storeWater > 0) setWaterOffset(0);   // backend persisted it — drop the offset
      toast.success(`+${amount < 1 ? `${amount * 1000}ml` : `${amount}L`} logged`);
      setCustomWater('');
    } catch (err) {
      setWaterOffset((prev) => prev - amount); // revert on error
      toast.error(err.message || 'Failed to log water');
    } finally {
      setAddingWater(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteNutritionLog(id);
      toast.success('Meal deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete meal');
    } finally {
      setDeletingId(null);
    }
  };

  const cardSx    = { ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' };
  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  const logsByDay = useMemo(() => {
    const map = {};
    nutritionLogs.forEach((log) => {
      const key = log.createdAt ? new Date(log.createdAt).toDateString() : 'Unknown';
      if (!map[key]) map[key] = { key, raw: log.createdAt, logs: [] };
      map[key].logs.push(log);
    });
    return Object.values(map).sort((a, b) => new Date(b.raw) - new Date(a.raw));
  }, [nutritionLogs]);


  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            NUTRITION HUB
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Track your fuel
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
          </Box>
          <Button
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, py: 1, boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
          >
            LOG MEAL
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* Coach Nutrition Plan */}
        {isLoadingPlan ? (
          <Skeleton variant="rounded" height={160} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <MenuBookIcon sx={{ fontSize: '0.9rem', color: accent }} />
              <SectionLabel>Nutrition Plan — By Your Coach</SectionLabel>
              {nutritionPlan && (
                <Chip
                  label={nutritionPlan.status?.toUpperCase() || 'ACTIVE'}
                  size="small"
                  sx={{ ml: 'auto', bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }}
                />
              )}
            </Box>

            {nutritionPlan ? (
              <Box>
                <Box sx={{ mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                    {nutritionPlan.title}
                  </Typography>
                  {nutritionPlan.description && (
                    <Typography sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>
                      {nutritionPlan.description}
                    </Typography>
                  )}
                </Box>

                {/* Calorie target — featured */}
                <Box sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.04), border: `1px solid ${getLimeAlpha(isDark, 0.12)}` }}>
                  <Typography sx={{ fontSize: '0.6rem', fontWeight: 800, color: 'text.disabled', letterSpacing: 2, textTransform: 'uppercase', fontFamily: FONT, mb: 0.5 }}>
                    Daily Calorie Target
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '2.2rem', color: 'text.primary', lineHeight: 1 }}>
                      {caloriesGoal}
                    </Typography>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', color: 'text.disabled' }}>
                      kcal / day
                    </Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={100} sx={{ mt: 1.2, height: 3, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05), '& .MuiLinearProgress-bar': { bgcolor: accent, borderRadius: 2 } }} />
                </Box>

                {/* Macro breakdown */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  {[
                    { label: 'PROTEIN', val: proteinGoal, color: accent,    kcal: proteinGoal * 4 },
                    { label: 'CARBS',   val: carbsGoal,   color: '#38bdf8', kcal: carbsGoal * 4   },
                    { label: 'FATS',    val: fatsGoal,    color: '#f59e0b', kcal: fatsGoal * 9    },
                  ].map(({ label, val, color, kcal }) => {
                    const pct = caloriesGoal > 0 ? Math.round((kcal / caloriesGoal) * 100) : 0;
                    return (
                      <Box key={label} sx={{ flex: 1, p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02) }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 1 }}>
                          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
                          <Typography sx={{ fontSize: '0.6rem', fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, textTransform: 'uppercase', fontFamily: FONT }}>
                            {label}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.5rem', color: 'text.primary', lineHeight: 1, mb: 0.8 }}>
                          {val}
                          <Typography component="span" sx={{ fontSize: '0.65rem', color: 'text.disabled', ml: 0.3, fontWeight: 700 }}>g</Typography>
                        </Typography>
                        <LinearProgress variant="determinate" value={pct} sx={{ height: 3, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05), mb: 0.5, '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 2 } }} />
                        <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', fontFamily: FONT }}>
                          {pct}% of calories
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                {/* Hydration target */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.2, borderRadius: 1.5, bgcolor: 'rgba(56,189,248,0.05)', border: '1px solid', borderColor: 'rgba(56,189,248,0.15)', mb: nutritionPlan.meals?.length > 0 ? 2.5 : 0 }}>
                  <WaterDropIcon sx={{ fontSize: '0.9rem', color: '#38bdf8' }} />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', color: 'text.primary' }}>
                    Hydration target
                  </Typography>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.9rem', color: '#38bdf8', ml: 'auto' }}>
                    {waterGoal}L / day
                  </Typography>
                </Box>

                {/* Meal schedule */}
                {nutritionPlan.meals?.length > 0 && (
                  <Box>
                    <Typography sx={{ fontSize: '0.6rem', fontWeight: 800, color: 'text.disabled', letterSpacing: 2, textTransform: 'uppercase', fontFamily: FONT, mb: 1 }}>
                      Meal Schedule
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 1 }}>
                      {nutritionPlan.meals.map((meal, i) => (
                        <Box
                          key={i}
                          sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02), '&:hover': { borderColor: getLimeAlpha(isDark, 0.18) }, transition: 'border-color 0.2s', display: 'flex', flexDirection: 'column', gap: 0.5 }}
                        >
                          <RestaurantIcon sx={{ fontSize: '1rem', color: accent }} />
                          <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.82rem', color: 'text.primary', textTransform: 'uppercase', letterSpacing: 0.5, lineHeight: 1.2 }}>
                            {meal.mealName}
                          </Typography>
                          {meal.time && (
                            <Typography sx={{ fontSize: '0.68rem', color: 'text.disabled', fontFamily: FONT }}>
                              {meal.time}
                            </Typography>
                          )}
                          {meal.calories > 0 && (
                            <Chip label={`${meal.calories} kcal`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20, alignSelf: 'flex-start', mt: 'auto' }} />
                          )}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <MenuBookIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                  No nutrition plan assigned yet
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: 'text.disabled', mt: 0.5 }}>
                  Your coach will assign a nutrition plan once you're linked
                </Typography>
              </Box>
            )}
          </Box>
        )}

        {/* Daily Calories Ring */}
        {isLoading ? (
          <Skeleton variant="rounded" height={240} sx={skeletonSx} />
        ) : (
          <Box sx={{ ...cardSx, alignItems: 'center', py: 3 }}>
            <SectionLabel>Daily Calories</SectionLabel>
            <CaloriesRing consumed={caloriesConsumed} goal={caloriesGoal} isDark={isDark} />
            <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', color: 'text.primary' }}>{caloriesConsumed}</Typography>
                <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase' }}>Consumed</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', color: accent }}>{Math.max(caloriesGoal - caloriesConsumed, 0)}</Typography>
                <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase' }}>Remaining</Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* Macro Cards */}
        {isLoading ? (
          <Skeleton variant="rounded" height={120} sx={skeletonSx} />
        ) : (
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
            <MacroCell label="Protein" current={proteinConsumed} goal={proteinGoal} color={accent}     isDark={isDark} />
            <MacroCell label="Carbs"   current={carbsConsumed}   goal={carbsGoal}   color="#38bdf8"    isDark={isDark} />
            <MacroCell label="Fats"    current={fatsConsumed}    goal={fatsGoal}    color="#f59e0b"    isDark={isDark} />
          </Box>
        )}

        {/* Hydration */}
        {!isLoading && (
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <WaterDropIcon sx={{ fontSize: '1rem', color: '#38bdf8' }} />
                <SectionLabel>Hydration</SectionLabel>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', color: '#38bdf8' }}>
                  {waterConsumed.toFixed(2).replace(/\.?0+$/, '')}L
                </Typography>
                <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: '0.72rem', color: 'text.disabled' }}>
                  / {waterGoal}L
                </Typography>
              </Box>
            </Box>

            <LinearProgress
              variant="determinate"
              value={waterGoal > 0 ? Math.min((waterConsumed / waterGoal) * 100, 100) : 0}
              sx={{ height: 6, borderRadius: 3, bgcolor: 'rgba(56,189,248,0.1)', '& .MuiLinearProgress-bar': { bgcolor: '#38bdf8', borderRadius: 3 } }}
            />

            {/* Quick-add buttons */}
            <Box sx={{ display: 'flex', gap: 0.8, mt: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              {[0.25, 0.5, 1].map((amount) => (
                <Button
                  key={amount}
                  onClick={() => handleAddWater(amount)}
                  disabled={addingWater}
                  size="small"
                  startIcon={<WaterDropIcon sx={{ fontSize: '0.7rem !important' }} />}
                  sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.68rem', letterSpacing: 1, color: '#38bdf8', border: '1px solid', borderColor: 'rgba(56,189,248,0.25)', borderRadius: 1.5, px: 1.2, py: 0.4, '&:hover': { bgcolor: 'rgba(56,189,248,0.08)', borderColor: '#38bdf8' }, '&.Mui-disabled': { opacity: 0.4 } }}
                >
                  +{amount < 1 ? `${amount * 1000}ml` : `${amount}L`}
                </Button>
              ))}

              {/* Custom amount */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
                <TextField
                  value={customWater}
                  onChange={(e) => setCustomWater(e.target.value)}
                  placeholder="Custom"
                  type="number"
                  size="small"
                  inputProps={{ min: 0.05, step: 0.05 }}
                  InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.65rem', color: 'text.disabled', fontFamily: FONT }}>L</Typography></InputAdornment> }}
                  sx={{ width: 90, '& .MuiOutlinedInput-root': { fontFamily: FONT, fontSize: '0.78rem', height: 30, '& fieldset': { borderColor: 'rgba(56,189,248,0.2)' }, '&:hover fieldset': { borderColor: '#38bdf8' }, '&.Mui-focused fieldset': { borderColor: '#38bdf8' } } }}
                />
                <Button
                  onClick={() => { const v = parseFloat(customWater); if (v > 0) handleAddWater(v); }}
                  disabled={!customWater || parseFloat(customWater) <= 0 || addingWater}
                  size="small"
                  sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, color: isDark ? '#0A0A0A' : 'white', bgcolor: '#38bdf8', borderRadius: 1.5, px: 1.2, py: 0.4, minWidth: 0, '&:hover': { bgcolor: '#38bdf8', opacity: 0.85 }, '&.Mui-disabled': { opacity: 0.4 } }}
                >
                  ADD
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {/* Meal Logbook — grouped by day */}
        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <SectionLabel>Daily Logbook</SectionLabel>
            {[1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={140} sx={skeletonSx} />
            ))}
          </Box>
        ) : logsByDay.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <SectionLabel>Daily Logbook</SectionLabel>
            {logsByDay.map(({ key: dayKey, raw, logs: dayLogs }) => {
              const dayCalories = dayLogs.reduce((sum, l) => sum + (l.totalDailyCalories ?? 0), 0);
              return (
                <Box key={dayKey} sx={cardSx}>
                  {/* Day header */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase', color: accent }}>
                      {formatDayLabel(raw)}
                    </Typography>
                    <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.85rem', color: accent }}>
                        {dayCalories}
                      </Typography>
                      <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled', fontFamily: FONT }}>
                        kcal total
                      </Typography>
                    </Box>
                  </Box>

                  {/* Log items for this day */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {dayLogs.map((log) => {
                      const logProtein = log.meals?.reduce((a, m) => a + (m.protein || 0), 0) ?? 0;
                      const logCarbs   = log.meals?.reduce((a, m) => a + (m.carbs   || 0), 0) ?? 0;
                      const logFat     = log.meals?.reduce((a, m) => a + (m.fat     || 0), 0) ?? 0;
                      const hasMacros  = logProtein + logCarbs + logFat > 0;
                      return (
                        <Box
                          key={log._id}
                          sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.02), '&:hover': { borderColor: getLimeAlpha(isDark, 0.15) }, transition: 'border-color 0.2s' }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: hasMacros ? 1 : 0 }}>
                            <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                              {log.meals?.[0]?.mealName || 'Meal'}
                              {log.meals?.length > 1 && (
                                <Typography component="span" sx={{ fontSize: '0.75rem', color: 'text.disabled', ml: 1, fontWeight: 600 }}>
                                  +{log.meals.length - 1} more
                                </Typography>
                              )}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.9rem', color: accent, flexShrink: 0 }}>
                                {log.totalDailyCalories ?? 0} kcal
                              </Typography>
                              <IconButton
                                onClick={() => handleDelete(log._id)}
                                disabled={deletingId === log._id}
                                size="small"
                                sx={{ color: 'text.disabled', '&:hover': { color: '#ef4444', bgcolor: 'rgba(239,68,68,0.08)' } }}
                              >
                                <DeleteIcon sx={{ fontSize: '1rem' }} />
                              </IconButton>
                            </Box>
                          </Box>

                          {hasMacros && (
                            <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
                              {logProtein > 0 && <Chip label={`${logProtein}g protein`} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                              {logCarbs > 0 && <Chip label={`${logCarbs}g carbs`} size="small" sx={{ bgcolor: 'rgba(56,189,248,0.1)', color: '#38bdf8', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                              {logFat > 0 && <Chip label={`${logFat}g fat`} size="small" sx={{ bgcolor: 'rgba(245,158,11,0.1)', color: '#f59e0b', fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                            </Box>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
          </Box>
        ) : (
          <Box sx={{ ...cardSx, textAlign: 'center', py: 6 }}>
            <SectionLabel>Daily Logbook</SectionLabel>
            <RestaurantIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1, mt: 2 }} />
            <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mb: 2 }}>
              No meals logged yet
            </Typography>
            <Button
              startIcon={<AddIcon />}
              onClick={handleOpen}
              sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
            >
              LOG YOUR FIRST MEAL
            </Button>
          </Box>
        )}
      </Box>

      {/* Log Meal Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15), borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.2rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            {editingLogId ? 'Edit Meal' : 'Log Meal'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'text.disabled' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            label="Meal Name *"
            value={form.mealName}
            onChange={handleChange('mealName')}
            fullWidth size="small"
            sx={inputSx(isDark)}
          />
          <TextField
            label="Total Calories" type="number" value={form.totalCalories}
            onChange={handleChange('totalCalories')} fullWidth size="small" sx={inputSx(isDark)}
            inputProps={{ min: 0, step: 1 }}
            InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>kcal</Typography></InputAdornment> }}
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Protein" type="number" value={form.protein}
              onChange={handleChange('protein')} fullWidth size="small" sx={inputSx(isDark)}
              inputProps={{ min: 0, step: 1 }}
              InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>g</Typography></InputAdornment> }}
            />
            <TextField
              label="Carbs" type="number" value={form.carbs}
              onChange={handleChange('carbs')} fullWidth size="small" sx={inputSx(isDark)}
              inputProps={{ min: 0, step: 1 }}
              InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>g</Typography></InputAdornment> }}
            />
            <TextField
              label="Fats" type="number" value={form.fats}
              onChange={handleChange('fats')} fullWidth size="small" sx={inputSx(isDark)}
              inputProps={{ min: 0, step: 1 }}
              InputProps={{ endAdornment: <InputAdornment position="end"><Typography sx={{ fontSize: '0.72rem', color: 'text.disabled', fontFamily: FONT }}>g</Typography></InputAdornment> }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={handleClose}
            disabled={isSaving}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 2 }}
          >
            CANCEL
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}
          >
            {isSaving ? 'SAVING...' : 'SAVE MEAL'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerNutrition;
