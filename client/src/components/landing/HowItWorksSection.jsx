import { Box, Container, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import SectionTitle from './SectionTitle';

export default function HowItWorksSection() {
  const { t } = useLanguage();
  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 }, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <Container maxWidth="lg">
        <SectionTitle label={t('landing.how.label')} title={t('landing.how.title')} />
        <Box component="ol" sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, listStyle: 'none', p: 0, m: 0 }}>
          {[1, 2, 3, 4].map((step) => (
            <Box component="li" key={step}>
              <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: 'primary.main', color: '#000', display: 'grid', placeItems: 'center', fontWeight: 900, mb: 2 }}>{step}</Box>
              <Typography component="h3" sx={{ color: 'white', fontWeight: 900, mb: 1 }}>{t(`landing.how.step_${step}_title`)}</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, fontSize: '0.92rem' }}>{t(`landing.how.step_${step}_desc`)}</Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
