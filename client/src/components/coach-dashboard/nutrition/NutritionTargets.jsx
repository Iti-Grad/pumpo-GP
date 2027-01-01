import { Box, TextField, Typography } from '@mui/material';
import { useLanguage } from '../../../context/LanguageContext';
import { TARGETS } from '../../../utils/planForms';
import SectionLabel from '../../ui/SectionLabel';

const KCAL = { targetProtein: 4, targetCarbs: 4, targetFats: 9 };

/** The daily targets, compared with what the macros and the meals add up to. */
export default function NutritionTargets({ form, onChange }) {
  const { t } = useLanguage();
  const calories = Number(form.targetCalories) || 0;
  const fromMacros = Object.entries(KCAL).reduce((sum, [key, kcal]) => sum + (Number(form[key]) || 0) * kcal, 0);
  const fromMeals = form.meals.reduce((sum, meal) => sum + (Number(meal.calories) || 0), 0);

  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', alignSelf: 'start' }}>
      <SectionLabel>{t('plans.targets')}</SectionLabel>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
        {TARGETS.map((key) => (
          <TextField
            key={key} size="small" type="number" required={key === 'targetCalories'} label={`${t(`plans.${key}`)} (${t(`plans.unit_name_${key}`)})`}
            value={form[key]} onChange={(e) => onChange({ [key]: e.target.value })}
            helperText={KCAL[key] && calories && Number(form[key]) ? t('plans.percent', { value: Math.round((form[key] * KCAL[key] * 100) / calories) }) : ''}
            slotProps={{ htmlInput: { min: 0, step: 'any' } }}
          />
        ))}
      </Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.8rem', mt: 2 }}>{t('plans.sum_macros', { value: Math.round(fromMacros) })}</Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>{t('plans.sum_meals', { value: Math.round(fromMeals) })}</Typography>
    </Box>
  );
}
