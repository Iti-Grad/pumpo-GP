import { useEffect, useRef, useState, useCallback } from 'react';
import { Box, Typography, Button, useTheme } from '@mui/material';
import { CheckCircle as PublishIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';
import useClientsStore from '../../store/coach/clients/clientsStore';

import MacroPanel from '../../components/coach-dashboard/nutrition/MacroPanel';
import MealBuilder from '../../components/coach-dashboard/nutrition/MealBuilder';
import NutritionalNotes from '../../components/coach-dashboard/nutrition/NutritionalNotes';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

// Converts a nutrition plan's meals array into editable display shape
const buildMealsFromPlan = (planMeals) =>
  planMeals.map((meal, i) => ({
    num: i + 1,
    name: meal.mealName || `Meal ${i + 1}`,
    time: meal.time || '—',
    tag: meal.calories ? `${meal.calories} kcal` : 'Planned',
    sources: [
      ...(meal.foods || []).map((f) => ({ label: 'FOOD', val: f })),
      meal.protein != null && { label: 'PROTEIN', val: `${meal.protein}g` },
      meal.carbs != null && { label: 'CARBS', val: `${meal.carbs}g` },
      meal.fat != null && { label: 'FAT', val: `${meal.fat}g` },
    ].filter(Boolean),
  }));

const FALLBACK_MEALS = () => [
  {
    num: 1, name: 'Early Morning Wake-up', time: '07:00 AM', tag: 'High Protein',
    sources: [
      { label: 'PROTEIN SOURCE', val: 'Whey Isolate (40g)' },
      { label: 'CARB SOURCE', val: 'Oatmeal (60g)' },
      { label: 'ADD-ONS', val: 'Blueberries (50g)' },
    ],
  },
  {
    num: 2, name: 'Performance Window', time: '10:30 AM', tag: 'High GI Carbs',
    sources: [{ label: 'FUEL SOURCE', val: 'Cyclic Dextrin + EAAs Complex', full: true }],
  },
  {
    num: 3, name: 'Post-Workout Re-feed', time: '12:30 PM', tag: 'Moderate Fats',
    sources: [
      { label: 'PROTEIN SOURCE', val: 'Chicken Breast (200g)' },
      { label: 'CARB SOURCE', val: 'Jasmine Rice (250g)' },
      { label: 'VEGETABLES', val: 'Asparagus (100g)' },
    ],
  },
];

// Converts editable meals back to the plan API shape
const mealsToApiShape = (meals) =>
  meals.map((m) => ({
    mealName: m.name,
    time: m.time,
    foods: m.sources.filter((s) => s.label === 'FOOD' || s.label === 'FUEL SOURCE' || s.label.includes('SOURCE') || s.label === 'VEGETABLES' || s.label === 'ADD-ONS').map((s) => s.val),
    calories: parseInt(m.tag) || 0,
    protein: 0, carbs: 0, fat: 0,
  }));

const Nutrition = () => {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  // ── store ──
  const nutritionPlans = useNutritionStore((state) => state.nutritionPlans);
  const nutritionLogs = useNutritionStore((state) => state.nutritionLogs);
  const isLoadingPlans = useNutritionStore((state) => state.isLoadingPlans);
  const isLoadingLogs = useNutritionStore((state) => state.isLoadingLogs);
  const fetchNutritionPlans = useNutritionStore((state) => state.fetchNutritionPlans);
  const fetchNutritionLogs = useNutritionStore((state) => state.fetchNutritionLogs);
  const updateNutritionPlan = useNutritionStore((state) => state.updateNutritionPlan);

  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);
  const activeClient = selectedClient || clients?.[0];

  // fetch on client change
  useEffect(() => {
    const uid = activeClient?._id || '';
    fetchNutritionPlans({ userId: uid });
    fetchNutritionLogs({ userId: uid });
  }, [activeClient?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const activePlan = nutritionPlans?.[0];
  const latestLog = nutritionLogs?.[0];
  const isLoading = isLoadingPlans || isLoadingLogs;

  // ── editable meals state — re-initialized when plan changes ──
  const [editableMeals, setEditableMeals] = useState([]);
  const [notes, setNotes] = useState({ metabolicStrategy: '', digestionNotes: '' });
  const lastPlanId = useRef(null);

  useEffect(() => {
    if (activePlan?._id !== lastPlanId.current) {
      lastPlanId.current = activePlan?._id || null;
      setEditableMeals(activePlan?.meals?.length > 0 ? buildMealsFromPlan(activePlan.meals) : FALLBACK_MEALS());
    }
    if (!activePlan && !isLoadingPlans) {
      setEditableMeals(FALLBACK_MEALS());
    }
  }, [activePlan, isLoadingPlans]);

  useEffect(() => {
    setNotes({
      metabolicStrategy: latestLog?.metabolicStrategy || '',
      digestionNotes: latestLog?.digestionNotes || '',
    });
  }, [latestLog]);

  // ── sync meals to backend ──
  const syncMeals = useCallback((updated) => {
    if (!activePlan?._id) return;
    updateNutritionPlan(activePlan._id, { meals: mealsToApiShape(updated) }).catch((err) => {
      console.error('Failed to sync meals:', err.message);
    });
  }, [activePlan, updateNutritionPlan]);

  // ── meal CRUD handlers ──
  const handleAddMeal = useCallback(() => {
    const next = [
      ...editableMeals,
      { num: editableMeals.length + 1, name: 'New Meal', time: '—', tag: 'Balanced', sources: [] },
    ];
    setEditableMeals(next);
    syncMeals(next);
  }, [editableMeals, syncMeals]);

  const handleDeleteMeal = useCallback((index) => {
    const next = editableMeals.filter((_, i) => i !== index).map((m, i) => ({ ...m, num: i + 1 }));
    setEditableMeals(next);
    syncMeals(next);
  }, [editableMeals, syncMeals]);

  const handleUpdateMeal = useCallback((index, field, value) => {
    const next = editableMeals.map((m, i) => (i === index ? { ...m, [field]: value } : m));
    setEditableMeals(next);
    syncMeals(next);
  }, [editableMeals, syncMeals]);

  // ── source CRUD handlers ──
  const handleAddSource = useCallback((mealIndex) => {
    const next = editableMeals.map((m, i) =>
      i === mealIndex ? { ...m, sources: [...m.sources, { label: 'FOOD', val: '' }] } : m
    );
    setEditableMeals(next);
  }, [editableMeals]);

  const handleDeleteSource = useCallback((mealIndex, srcIndex) => {
    const next = editableMeals.map((m, i) =>
      i === mealIndex ? { ...m, sources: m.sources.filter((_, j) => j !== srcIndex) } : m
    );
    setEditableMeals(next);
    syncMeals(next);
  }, [editableMeals, syncMeals]);

  const handleUpdateSource = useCallback((mealIndex, srcIndex, field, value) => {
    const next = editableMeals.map((m, i) =>
      i === mealIndex
        ? { ...m, sources: m.sources.map((s, j) => (j === srcIndex ? { ...s, [field]: value } : s)) }
        : m
    );
    setEditableMeals(next);
    syncMeals(next);
  }, [editableMeals, syncMeals]);

  // ── notes handler ──
  const handleUpdateNotes = useCallback((field, value) => {
    setNotes((prev) => ({ ...prev, [field]: value }));
  }, []);

  // ── macro targets ──
  const [overrides, setOverrides] = useState({});

  const targets = {
    calories: overrides.calories ?? activePlan?.targetCalories ?? 2850,
    protein: overrides.protein ?? activePlan?.targetProtein ?? 220,
    carbs: overrides.carbs ?? activePlan?.targetCarbs ?? 310,
    fats: overrides.fats ?? activePlan?.targetFats ?? 80,
    water: overrides.water ?? activePlan?.targetWater ?? 3,
    sodium: overrides.sodium ?? 2.3,
  };

  const handleUpdateTarget = (field, rawValue) => {
    const parsed = parseFloat(rawValue);
    if (isNaN(parsed)) return;
    setOverrides((prev) => ({ ...prev, [field]: parsed }));
    if (activePlan?._id) {
      const key = { calories: 'targetCalories', protein: 'targetProtein', carbs: 'targetCarbs', fats: 'targetFats', water: 'targetWater' }[field];
      if (key) updateNutritionPlan(activePlan._id, { [key]: parsed }).catch((err) => console.error(err.message));
    }
  };

  const totalCalFromMacros = targets.protein * 4 + targets.carbs * 4 + targets.fats * 9;
  const proteinRatio = totalCalFromMacros > 0 ? Math.round((targets.protein * 4 / totalCalFromMacros) * 100) : 31;
  const carbsRatio = totalCalFromMacros > 0 ? Math.round((targets.carbs * 4 / totalCalFromMacros) * 100) : 44;
  const fatsRatio = totalCalFromMacros > 0 ? Math.round((targets.fats * 9 / totalCalFromMacros) * 100) : 25;

  const macros = [
    { key: 'protein', label: t('coach.nutrition.protein'), sub: t('coach.nutrition.growth_repair'), value: targets.protein, unit: 'g', ratio: `${proteinRatio}%`, color: accent },
    { key: 'carbs', label: t('coach.nutrition.carbohydrates'), sub: t('coach.nutrition.performance_fuel'), value: targets.carbs, unit: 'g', ratio: `${carbsRatio}%`, color: '#3b82f6' },
    { key: 'fats', label: t('coach.nutrition.fats'), sub: t('coach.nutrition.hormonal_support'), value: targets.fats, unit: 'g', ratio: `${fatsRatio}%`, color: '#f59e0b' },
  ];

  // ── deploy plan ──
  const handleDeployPlan = async () => {
    if (!activePlan?._id) { toast.error('No active plan to deploy'); return; }
    try {
      await updateNutritionPlan(activePlan._id, {
        meals: mealsToApiShape(editableMeals),
        targetCalories: targets.calories,
        targetProtein: targets.protein,
        targetCarbs: targets.carbs,
        targetFats: targets.fats,
        targetWater: targets.water,
        status: 'active',
      });
      toast.success('Nutrition plan deployed successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to deploy plan');
    }
  };

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5 }}>
            Coach Dashboard
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.nutrition.meal_plan_structure')}
          </Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5, fontFamily: FONT, letterSpacing: 0.5 }}>
            {activePlan ? activePlan.title : t('coach.nutrition.defining_physiological_demand')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary', '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) } }}
          >
            {t('coach.nutrition.save_draft')}
          </Button>
          <Button
            variant="contained"
            startIcon={<PublishIcon />}
            onClick={handleDeployPlan}
            sx={{ bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)', '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' } }}
          >
            {t('coach.nutrition.deploy_plan')}
          </Button>
        </Box>
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '320px 1fr' }, gap: 0, border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', mb: 3 }}>
        <MacroPanel targets={targets} macros={macros} isLoading={isLoading} isDark={isDark} t={t} isRTL={isRTL} onUpdateTarget={handleUpdateTarget} />

        <Box sx={{ p: 3, bgcolor: 'background.default' }}>
          <MealBuilder
            meals={editableMeals}
            isLoading={isLoading}
            isDark={isDark}
            t={t}
            isRTL={isRTL}
            onAddMeal={handleAddMeal}
            onDeleteMeal={handleDeleteMeal}
            onUpdateMeal={handleUpdateMeal}
            onAddSource={handleAddSource}
            onDeleteSource={handleDeleteSource}
            onUpdateSource={handleUpdateSource}
          />
          <NutritionalNotes
            notes={notes}
            onUpdateNotes={handleUpdateNotes}
            isDark={isDark}
            t={t}
            isRTL={isRTL}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default Nutrition;
