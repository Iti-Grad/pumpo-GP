import { Box, Skeleton } from '@mui/material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import usePlanEditor from '../../hooks/usePlanEditor';
import { nutritionForm } from '../../utils/planForms';
import { printPlan } from '../../utils/printPlan';
import MealBuilder from '../../components/coach-dashboard/nutrition/MealBuilder';
import NutritionTargets from '../../components/coach-dashboard/nutrition/NutritionTargets';
import PlanPage from '../../components/plans/PlanPage';
import PlanToolbar from '../../components/plans/PlanToolbar';
import EmptyState from '../../components/ui/EmptyState';

function NutritionEditor({ client }) {
  const { t, lang } = useLanguage();
  const editor = usePlanEditor('nutrition', client._id, nutritionForm);
  const { form, edit, loadFailed } = editor;

  if (loadFailed) return <EmptyState title={t('plans.load_failed')} />;
  if (!form) return <Skeleton variant="rounded" height={420} />;

  const handlePrint = () => {
    const opened = printPlan({ type: 'nutrition', plan: nutritionForm.toPlan(form), clientName: client.profile?.fullName || client.username, t, lang });
    if (!opened) toast.error(t('plans.popup_blocked'));
  };

  return (
    <>
      <PlanToolbar type="nutrition" client={client} editor={editor} isEmpty={nutritionForm.isEmpty(form)} onPrint={handlePrint} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '300px minmax(0, 1fr)' }, gap: 2 }}>
        <NutritionTargets form={form} onChange={edit} />
        <MealBuilder meals={form.meals} onChange={(meals) => edit({ meals })} />
      </Box>
    </>
  );
}

export default function Nutrition() {
  return <PlanPage type="nutrition" Editor={NutritionEditor} />;
}
