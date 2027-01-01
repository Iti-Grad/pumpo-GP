import { Chip } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';

const COLORS = { draft: 'info', active: 'success', archived: 'default' };

export default function PlanStatusChip({ status }) {
  const { t } = useLanguage();
  return <Chip size="small" variant="outlined" color={COLORS[status]} label={t(`plans.status_${status}`)} sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800 }} />;
}
