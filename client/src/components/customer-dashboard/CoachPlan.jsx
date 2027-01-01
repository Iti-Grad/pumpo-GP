import { Box, Skeleton, Typography, useTheme } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe } from '../../theme/glowStripe';
import { formatDate } from '../../utils/formatDate';
import PlanContent from '../plans/PlanContent';
import PlanList from '../plans/PlanList';
import EmptyState from '../ui/EmptyState';
import SectionLabel from '../ui/SectionLabel';

/** The client's current plan from the coach, and the ones before it. */
export default function CoachPlan({ type, plan, previousPlans, isLoading, onLogDay }) {
  const { t, lang, isRTL } = useLanguage();
  const isDark = useTheme().palette.mode === 'dark';
  if (isLoading) return <Skeleton variant="rounded" height={200} />;

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5 }}>
      <SectionLabel>{t(`plans.mine_${type}`)}</SectionLabel>
      {plan ? (
        <>
          <Typography sx={{ fontWeight: 900, fontSize: '1.2rem' }}>{plan.title}</Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.78rem', mb: 2 }}>{formatDate(plan.startDate, lang)} – {formatDate(plan.endDate, lang)}</Typography>
          <PlanContent type={type} plan={plan} onLogDay={onLogDay} />
        </>
      ) : (
        <EmptyState compact title={t('plans.mine_none')} subtitle={t('plans.mine_none_hint')} />
      )}
      {previousPlans.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <SectionLabel>{t('plans.previous')}</SectionLabel>
          <PlanList type={type} plans={previousPlans} />
        </Box>
      )}
    </Box>
  );
}
