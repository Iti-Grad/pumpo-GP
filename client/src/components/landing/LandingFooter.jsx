import { Box, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function LandingFooter({ sections }) {
  const { t } = useLanguage();
  const linkSx = { color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', '&:hover': { color: 'white' } };
  return (
    <Box component="footer" sx={{ py: 5, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <Container maxWidth="lg" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 3 }}>
        <Typography sx={{ color: 'primary.main', fontWeight: 900, fontStyle: 'italic', fontSize: '1.3rem' }}>PUMPO</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {sections.map((id) => <Link key={id} href={`#${id}`} underline="none" sx={linkSx}>{t(`landing.navbar.${id}`)}</Link>)}
          <Link component={RouterLink} to="/login" underline="none" sx={linkSx}>{t('landing.navbar.login')}</Link>
        </Box>
        <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem' }}>© {new Date().getFullYear()} PUMPO. {t('footer.all_rights_reserved')}</Typography>
      </Container>
    </Box>
  );
}
