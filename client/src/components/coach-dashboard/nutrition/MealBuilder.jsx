import { Box, Button, IconButton, TextField, Typography } from '@mui/material';
import { Add as AddIcon, ArrowDownward as DownIcon, ArrowUpward as UpIcon, Close as RemoveIcon } from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';
import { MEAL_NUMBERS, newMeal } from '../../../utils/planForms';

/** The meals of a nutrition plan, in the order of the day. */
export default function MealBuilder({ meals, onChange }) {
  const { t } = useLanguage();
  const change = (key, values) => onChange(meals.map((m) => (m.key === key ? { ...m, ...values } : m)));
  const move = (index, step) => {
    const next = [...meals];
    next.splice(index + step, 0, next.splice(index, 1)[0]);
    onChange(next);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {meals.map((meal, i) => {
        const field = (key) => ({ size: 'small', label: t(`plans.${key}`), value: meal[key], onChange: (e) => change(meal.key, { [key]: e.target.value }) });
        return (
          <Box key={meal.key} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
              <Typography sx={{ flex: 1, fontWeight: 900, color: 'primary.main' }}>{t('plans.meal_number', { number: i + 1 })}</Typography>
              <IconButton size="small" aria-label={t('plans.move_up')} disabled={i === 0} onClick={() => move(i, -1)}><UpIcon sx={{ fontSize: 18 }} /></IconButton>
              <IconButton size="small" aria-label={t('plans.move_down')} disabled={i === meals.length - 1} onClick={() => move(i, 1)}><DownIcon sx={{ fontSize: 18 }} /></IconButton>
              <IconButton size="small" aria-label={t('plans.remove')} onClick={() => onChange(meals.filter((m) => m.key !== meal.key))}><RemoveIcon sx={{ fontSize: 18 }} /></IconButton>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.5, mb: 1.5 }}>
              <TextField {...field('mealName')} slotProps={{ htmlInput: { maxLength: 100 } }} />
              <TextField {...field('time')} slotProps={{ htmlInput: { maxLength: 30 } }} />
            </Box>
            <TextField {...field('foods')} fullWidth multiline minRows={2} helperText={t('plans.foods_hint')} sx={{ mb: 1.5 }} />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 1.5 }}>
              {MEAL_NUMBERS.map((key) => <TextField key={key} {...field(key)} type="number" slotProps={{ htmlInput: { min: 0, step: 'any' } }} />)}
            </Box>
          </Box>
        );
      })}
      <Button onClick={() => onChange([...meals, newMeal()])} disabled={meals.length >= 20} sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 3, color: 'text.secondary', gap: 1, letterSpacing: 0 }}>
        <AddIcon />{t('plans.add_meal')}
      </Button>
    </Box>
  );
}
