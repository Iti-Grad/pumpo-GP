import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import useAuthStore from '../../store/auth/authStore';
import { formatMoney } from '../../utils/formatMoney';
import SectionTitle from './SectionTitle';

export default function PackagesSection({ offer }) {
  const { t, lang } = useLanguage();
  const role = useAuthStore((s) => s.user?.role);

  return (
    <Box id="packages" component="section" sx={{ py: { xs: 8, md: 12 }, borderTop: '1px solid rgba(255,255,255,0.05)', scrollMarginTop: 80 }}>
      <Container maxWidth="lg">
        <SectionTitle label={t('landing.packages.label')} title={t('landing.packages.title')} />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3 }}>
          {offer.packages.map((pkg) => (
            <Box key={pkg._id} sx={{ width: 300, maxWidth: '100%', p: 3.5, display: 'flex', flexDirection: 'column', bgcolor: '#111', borderRadius: 4, border: '1px solid rgba(198,241,53,0.2)' }}>
              <Typography component="h3" sx={{ color: 'white', fontWeight: 900, fontSize: '1.2rem' }}>{pkg.title}</Typography>
              {pkg.description && <Typography dir="auto" sx={{ color: 'rgba(255,255,255,0.7)', mt: 1, fontSize: '0.9rem', lineHeight: 1.6 }}>{pkg.description}</Typography>}
              <Typography sx={{ color: 'primary.main', fontWeight: 900, fontSize: '1.9rem', mt: 2 }}>{formatMoney(pkg.price, lang, offer.currency)}</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.6)', mb: 3 }}>{t('packages.days', { count: pkg.durationDays })}</Typography>
              {role !== 'Coach' && (
                <Button component={RouterLink} to={role ? '/dashboard/payments' : '/register'} variant="contained" sx={{ mt: 'auto', fontWeight: 900, borderRadius: 10 }}>
                  {t('landing.packages.choose')}
                </Button>
              )}
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
