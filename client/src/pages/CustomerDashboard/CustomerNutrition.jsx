import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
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
    <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: '200px' } }}>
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

const EMPTY_FORM = { mealName: '', totalCalories: '', protein: '', carbs: '', fats: '' };

const CustomerNutrition = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const nutritionLogs   = useCustomerNutritionLogs();
  const nutritionPlan   = useCustomerNutritionPlan();
  const isLoading       = useIsLoadingCustomerNutrition();
  const isLoadingPlan   = useIsLoadingNutritionPlan();
  const fetchNutritionLogs = useFetchNutritionLogs();
  const fetchNutritionPlan = useFetchNutritionPlan();
  const createNutritionLog = useCreateNutritionLog();
  const updateNutritionLog = useUpdateNutritionLog();
  const deleteNutritionLog = useDeleteNutritionLog();

  const [modalOpen, setModalOpen]       = useState(false);
  const [editingLogId, setEditingLogId] = useState(null);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [isSaving, setIsSaving]         = useState(false);
  const [deletingId, setDeletingId]     = useState(null);

  useEffect(() => {
    fetchNutritionLogs();
    fetchNutritionPlan();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const today    = new Date().toDateString();
  const todayLog = nutritionLogs.find((log) => new Date(log.createdAt).toDateString() === today) || nutritionLogs[0] || null;

  const caloriesGoal  = nutritionPlan?.targetCalories  ?? todayLog?.targetCalories  ?? 2500;
  const proteinGoal   = nutritionPlan?.targetProtein   ?? todayLog?.targetProtein   ?? 180;
  const carbsGoal     = nutritionPlan?.targetCarbs     ?? todayLog?.targetCarbs     ?? 300;
  const fatsGoal      = nutritionPlan?.targetFats      ?? todayLog?.targetFats      ?? 80;
  const waterGoal     = nutritionPlan?.targetWater     ?? todayLog?.targetWater     ?? 3;

  const todayLogs = nutritionLogs.filter((log) => new Date(log.createdAt).toDateString() === today);
  const sumMeal = (logs, field) => logs.reduce((sum, l) => sum + (l.meals?.reduce((a, m) => a + (m[field] || 0), 0) ?? 0), 0);
  const caloriesConsumed = todayLogs.reduce((sum, l) => sum + (l.totalDailyCalories ?? 0), 0);
  const proteinConsumed  = sumMeal(todayLogs, 'protein');
  const carbsConsumed    = sumMeal(todayLogs, 'carbs');
  const fatsConsumed     = sumMeal(todayLogs, 'fat');
  const waterConsumed    = todayLog?.water ?? 0;

  const handleOpen  = () => { setEditingLogId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const handleClose = () => { setModalOpen(false); setEditingLogId(null); setForm(EMPTY_FORM); };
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
    setIsSaving(true);
    try {
      const cal = form.totalCalories ? Number(form.totalCalories) : 0;
      const payload = {
        meals: [{
          mealName: form.mealName.trim(),
          calories: cal,
          protein:  form.protein ? Number(form.protein) : 0,
          carbs:    form.carbs   ? Number(form.carbs)   : 0,
          fat:      form.fats    ? Number(form.fats)    : 0,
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

  const cardSx    = { ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' };
  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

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
            Fuel your engine
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
          </Box>
          <Button startIcon={<AddIcon />} onClick={handleOpen} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, py: 1, boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`, '&:hover': { bgcolor: accent, opacity: 0.9 } }}>
            LOG MEAL
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* Nutrition Plan Targets */}
        {!isLoadingPlan && nutritionPlan && (
            <Box sx={{ ...cardSx, bgcolor: getLimeAlpha(isDark, 0.03) }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0 }}>
                <MenuBookIcon sx={{ fontSize: '1rem', color: accent }} />
                <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary', flex: 1 }}>
                  {nutritionPlan.title}
                </Typography>
                <Chip label={nutritionPlan.status?.toUpperCase() || 'ACTIVE'} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }} />
              </Box>
              {nutritionPlan.description && (
                <Typography sx={{ fontFamily: FONT, fontSize: '0.78rem', color: 'text.secondary', mt: 1 }}>
                  {nutritionPlan.description}
                </Typography>
              )}
            </Box>
        )}

        {/* Calories Ring */}
          {isLoading ? (
            <Skeleton variant="rounded" height={240} sx={skeletonSx} />
          ) : (
            <Box sx={{ ...cardSx, display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3 }}>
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

          {isLoading ? (
            <Skeleton variant="rounded" height={240} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={9}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    <MacroCell label="Protein" current={proteinConsumed} goal={proteinGoal} color={accent} isDark={isDark} />
                    <MacroCell label="Carbs" current={carbsConsumed} goal={carbsGoal} color="#38bdf8" isDark={isDark} />
                    <MacroCell label="Fats" current={fatsConsumed} goal={fatsGoal} color="rgba(255,255,255,0.5)" isDark={isDark} />
                  </Box>
                </Grid>
                <Grid item xs={12} md={3} sx={{ borderLeft: { md: '1px solid' }, borderColor: { md: 'divider' }, pl: { md: 3 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <WaterDropIcon sx={{ fontSize: '1rem', color: '#38bdf8' }} />
                      <SectionLabel>Hydration</SectionLabel>
                    </Box>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>
                      {waterConsumed}L / {waterGoal}L
                    </Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={waterGoal > 0 ? Math.min((waterConsumed / waterGoal) * 100, 100) : 0} sx={{ height: 6, borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.08), '& .MuiLinearProgress-bar': { bgcolor: '#38bdf8', borderRadius: 3 } }} />
                </Grid>
              </Grid>
            </Box>
          )}

        {/* Meal Log */}
          {isLoading ? (
            <Skeleton variant="rounded" height={200} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Daily Logbook</SectionLabel>
              {nutritionLogs.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {nutritionLogs.slice(0, 10).map((log) => (
                    <Box
                      key={log._id}
                      sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}
                    >
                      <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent, flexShrink: 0 }}>
                        <RestaurantIcon sx={{ fontSize: '1rem' }} />
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 0.5, color: 'text.primary', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {log.meals?.[0]?.mealName || 'Meal'}
                        </Typography>
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled' }}>
                          {log.createdAt ? new Date(log.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 800, fontSize: '0.9rem', color: accent, flexShrink: 0 }}>
                        {log.totalDailyCalories ?? 0} kcal
                      </Typography>
                      <IconButton onClick={() => handleOpenEdit(log)} size="small" sx={{ color: 'text.disabled', flexShrink: 0, '&:hover': { color: accent, bgcolor: getLimeAlpha(isDark, 0.08) } }}>
                        <EditIcon sx={{ fontSize: '1rem' }} />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(log._id)} disabled={deletingId === log._id} size="small" sx={{ color: 'text.disabled', flexShrink: 0, '&:hover': { color: '#ef4444', bgcolor: 'rgba(239,68,68,0.08)' } }}>
                        <DeleteIcon sx={{ fontSize: '1rem' }} />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <RestaurantIcon sx={{ fontSize: '2.5rem', color: 'text.disabled', mb: 1 }} />
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mb: 2 }}>
                    No meals logged yet
                  </Typography>
                  <Button startIcon={<AddIcon />} onClick={handleOpen} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 2, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 } }}>
                    LOG YOUR FIRST MEAL
                  </Button>
                </Box>
              )}
            </Box>
          )}
      </Box>

      {/* Log/Edit Meal Modal */}
      <Dialog open={modalOpen} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15), borderRadius: 3 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.2rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            {editingLogId ? 'Edit Meal' : 'Log Meal'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'text.disabled' }}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField label="Meal Name *" value={form.mealName} onChange={handleChange('mealName')} fullWidth size="small" sx={inputSx(isDark)} />
          <TextField label="Total Calories (kcal)" type="number" value={form.totalCalories} onChange={handleChange('totalCalories')} fullWidth size="small" sx={inputSx(isDark)} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="Protein (g)" type="number" value={form.protein} onChange={handleChange('protein')} fullWidth size="small" sx={inputSx(isDark)} />
            <TextField label="Carbs (g)"   type="number" value={form.carbs}   onChange={handleChange('carbs')}   fullWidth size="small" sx={inputSx(isDark)} />
            <TextField label="Fats (g)"    type="number" value={form.fats}    onChange={handleChange('fats')}    fullWidth size="small" sx={inputSx(isDark)} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={handleClose} disabled={isSaving} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 2 }}>
            CANCEL
          </Button>
          <Button onClick={handleSave} disabled={isSaving} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2, '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}>
            {isSaving ? 'SAVING...' : editingLogId ? 'UPDATE MEAL' : 'SAVE MEAL'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerNutrition;