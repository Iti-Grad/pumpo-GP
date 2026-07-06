import { useEffect, useRef, useState, useCallback } from 'react';
import { Box, Typography, Button, Avatar, Menu, MenuItem, useTheme } from '@mui/material';
import { Save as SaveIcon, Print as PrintIcon, ArrowDropDown, CheckCircle as CheckIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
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
    protein: parseFloat(m.sources.find((s) => s.label === 'PROTEIN')?.val) || 0,
    carbs: parseFloat(m.sources.find((s) => s.label === 'CARBS')?.val) || 0,
    fat: parseFloat(m.sources.find((s) => s.label === 'FAT')?.val) || 0,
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
  const createNutritionPlan = useNutritionStore((state) => state.createNutritionPlan);
  const updateNutritionPlan = useNutritionStore((state) => state.updateNutritionPlan);

  const selectedClient = useClientsStore((state) => state.selectedClient);
  const clients = useClientsStore((state) => state.clients);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  const [pickedClientId, setPickedClientId] = useState(null);
  const [clientAnchor, setClientAnchor] = useState(null);
  const activeClient = clients.find((c) => c._id === pickedClientId) || selectedClient || clients?.[0];

  // fetch clients on mount; initialize picker once list is available
  useEffect(() => {
    if (clients.length === 0) fetchClients({ status: 'active', limit: 100 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (pickedClientId == null && clients.length > 0) {
      setPickedClientId(selectedClient?._id || clients[0]?._id);
    }
  }, [clients.length]); // eslint-disable-line react-hooks/exhaustive-deps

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

  // ── print nutrition plan as PDF ──
  const printNutritionPlanAsPdf = useCallback(() => {
    const clientName = activeClient?.profile?.fullName || activeClient?.username || 'Client';
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const mealsHtml = editableMeals.map((meal) => {
      const foodItems = meal.sources
        .filter((s) => s.label !== 'PROTEIN' && s.label !== 'CARBS' && s.label !== 'FAT')
        .map((s) => `<li>${s.val}</li>`).join('');
      const macros = meal.sources
        .filter((s) => ['PROTEIN', 'CARBS', 'FAT'].includes(s.label))
        .map((s) => `<span class="macro">${s.label}: ${s.val}</span>`).join('');

      return `
        <div class="meal">
          <div class="meal-header">
            <span class="meal-name">${meal.name}</span>
            <span class="meal-time">${meal.time || ''}</span>
            <span class="meal-tag">${meal.tag || ''}</span>
          </div>
          ${foodItems ? `<ul class="foods">${foodItems}</ul>` : ''}
          ${macros ? `<div class="macros">${macros}</div>` : ''}
        </div>`;
    }).join('');

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Nutrition Plan — ${clientName}</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 40px; color: #111; background: #fff; }
      .header { border-bottom: 3px solid #c6f135; padding-bottom: 20px; margin-bottom: 32px; }
      .title { font-size: 28px; font-weight: 900; letter-spacing: -0.5px; margin: 0 0 4px; }
      .meta { font-size: 13px; color: #666; }
      .targets { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 32px; }
      .target { background: #f5f5f5; border-radius: 8px; padding: 10px 18px; font-size: 13px; }
      .target strong { display: block; font-size: 18px; font-weight: 900; }
      .meal { border: 1px solid #e5e5e5; border-radius: 10px; padding: 18px 22px; margin-bottom: 16px; }
      .meal-header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
      .meal-name { font-weight: 800; font-size: 15px; }
      .meal-time { color: #888; font-size: 12px; }
      .meal-tag { margin-left: auto; font-size: 11px; font-weight: 700; background: #f0ffd0; color: #4a7c00; border-radius: 4px; padding: 2px 8px; }
      .foods { margin: 0 0 10px; padding-left: 20px; font-size: 13px; color: #333; }
      .foods li { margin-bottom: 3px; }
      .macros { display: flex; gap: 12px; flex-wrap: wrap; }
      .macro { font-size: 12px; font-weight: 700; background: #f5f5f5; border-radius: 4px; padding: 3px 10px; }
      @media print { body { padding: 24px; } }
    </style></head><body>
    <div class="header">
      <p class="title">Nutrition Plan — ${clientName}</p>
      <p class="meta">${activePlan?.title || 'Custom Plan'} · Generated ${date}</p>
    </div>
    <div class="targets">
      <div class="target"><strong>${targets.calories}</strong> Calories</div>
      <div class="target"><strong>${targets.protein}g</strong> Protein</div>
      <div class="target"><strong>${targets.carbs}g</strong> Carbs</div>
      <div class="target"><strong>${targets.fats}g</strong> Fats</div>
      ${targets.water ? `<div class="target"><strong>${targets.water}L</strong> Water</div>` : ''}
    </div>
    ${mealsHtml}
    </body></html>`;

    const win = window.open('', '_blank', 'width=860,height=700');
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  }, [activeClient, editableMeals, activePlan, targets]);

  // ── deploy plan — create if none exists, update otherwise ──
  const handleDeployPlan = async () => {
    const payload = {
      meals: mealsToApiShape(editableMeals),
      targetCalories: targets.calories,
      targetProtein: targets.protein,
      targetCarbs: targets.carbs,
      targetFats: targets.fats,
      targetWater: targets.water,
      status: 'active',
    };

    try {
      if (activePlan?._id) {
        await updateNutritionPlan(activePlan._id, payload);
      } else {
        if (!activeClient?._id) { toast.error('No client selected'); return; }
        const clientName = activeClient.profile?.fullName || activeClient.username || 'Client';
        const now = new Date();
        await createNutritionPlan({
          customerId: activeClient._id,
          title: `${clientName} — Nutrition Plan`,
          description: '',
          ...payload,
          startDate: now.toISOString(),
          endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
      }
      toast.success('Nutrition plan deployed successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to deploy plan');
    }
  };

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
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
            sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.8rem', borderRadius: 1.5, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, color: 'text.primary', bgcolor: getLimeAlpha(isDark, 0.04), '&:hover': { borderColor: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.08) }, px: 1.5, gap: 1, textTransform: 'none' }}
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

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<PrintIcon />}
            disabled={editableMeals.length === 0}
            onClick={printNutritionPlanAsPdf}
            sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary', '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: getLimeAlpha(isDark, 0.06) }, '&.Mui-disabled': { opacity: 0.4 } }}
          >
            PRINT PDF
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleDeployPlan}
            disabled={!activeClient}
            sx={{ bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem', borderRadius: 1.5, boxShadow: '0 8px 20px rgba(198,241,53,0.25)', '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' }, '&.Mui-disabled': { opacity: 0.6 } }}
          >
            SAVE PLAN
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
