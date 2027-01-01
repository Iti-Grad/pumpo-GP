import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material';
import { ExpandMore as ExpandIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatDate';
import PlanContent from './PlanContent';
import PlanStatusChip from './PlanStatusChip';

/** Plans that open when clicked. onCopy adds a button to each one. */
export default function PlanList({ type, plans, onCopy }) {
  const { t, lang } = useLanguage();
  if (!plans.length) return <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem', py: 2 }}>{t('plans.none')}</Typography>;

  return plans.map((plan) => (
    <Accordion
      key={plan._id} disableGutters elevation={0} slotProps={{ transition: { unmountOnExit: true } }}
      sx={{ bgcolor: 'transparent', backgroundImage: 'none', borderBottom: '1px solid', borderColor: 'divider', '&::before': { display: 'none' } }}
    >
      <AccordionSummary expandIcon={<ExpandIcon />} sx={{ px: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.2 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '0.88rem' }}>{plan.title}</Typography>
          <PlanStatusChip status={plan.status} />
          <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
            {plan.version
              ? `${t('plans.version', { number: plan.version })} · ${formatDate(plan.publishedAt, lang)}${plan.archivedAt ? ` – ${formatDate(plan.archivedAt, lang)}` : ''}`
              : formatDate(plan.updatedAt, lang)}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 0 }}>
        {onCopy && <Button size="small" variant="contained" onClick={() => onCopy(plan)} sx={{ mb: 2, py: 0.8, letterSpacing: 0 }}>{t('plans.copy_this')}</Button>}
        <PlanContent type={type} plan={plan} />
      </AccordionDetails>
    </Accordion>
  ));
}
