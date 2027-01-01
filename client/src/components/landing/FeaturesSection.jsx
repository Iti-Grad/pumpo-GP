import { Box, Container, Typography } from '@mui/material';
import { Assignment, FitnessCenter, PhotoCamera, Restaurant, ShowChart, WhatsApp } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import SectionTitle from './SectionTitle';

const FEATURES = [
  ['plans', Assignment], ['workouts', FitnessCenter], ['nutrition', Restaurant],
  ['progress', ShowChart], ['photos', PhotoCamera], ['contact', WhatsApp],
];

export default function FeaturesSection() {
  const { t } = useLanguage();
  return (
    <Box id="features" component="section" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 80 }}>
      <Container maxWidth="lg">
        <SectionTitle label={t('landing.features.label')} title={t('landing.features.title')} />
        <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' } }}>
          {FEATURES.map(([key, Icon]) => (
            <Box key={key} sx={{ p: 3.5, bgcolor: '#111', borderRadius: 4, border: '1px solid rgba(198,241,53,0.12)' }}>
              <Icon sx={{ fontSize: 36, color: 'primary.main', mb: 2 }} />
              <Typography component="h3" sx={{ fontWeight: 900, fontSize: '1.05rem', color: 'white', mb: 1 }}>{t(`landing.features.${key}_title`)}</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, fontSize: '0.92rem' }}>{t(`landing.features.${key}_desc`)}</Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
