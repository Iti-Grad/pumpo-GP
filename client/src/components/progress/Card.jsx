import { Alert, Box, Button, Paper } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import SectionLabel from '../ui/SectionLabel';

/** A titled box. While `isLoading` its content is dimmed, so old numbers are not taken for the new period. */
export default function Card({ title, action, isLoading, children, sx }) {
  return (
    <Paper sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', backgroundImage: 'none', boxShadow: 'none', minWidth: 0, ...sx }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2, minHeight: 30 }}>
        <SectionLabel sx={{ mb: 0, color: 'text.secondary' }}>{title}</SectionLabel>
        {action}
      </Box>
      <Box aria-busy={Boolean(isLoading)} sx={{ opacity: isLoading ? 0.35 : 1, transition: 'opacity 0.15s' }}>{children}</Box>
    </Paper>
  );
}

export function LoadError({ onRetry }) {
  const { t } = useLanguage();
  return (
    <Alert severity="error" action={<Button color="inherit" size="small" onClick={onRetry} sx={{ p: 0.5, letterSpacing: 0 }}>{t('progress.retry')}</Button>}>
      {t('progress.load_failed')}
    </Alert>
  );
}
