import { Box, Typography, Link, Container } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: 'background.paper',
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © {currentYear} <span style={{ color: 'var(--mui-palette-primary-main)', fontWeight: 700 }}>PUMPO</span>. {t('footer.all_rights_reserved')}
          </Typography>

          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link href="#" underline="none" variant="body2" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
              {t('footer.privacy_policy')}
            </Link>
            <Link href="#" underline="none" variant="body2" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
              {t('footer.terms_of_service')}
            </Link>
            <Link href="#" underline="none" variant="body2" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
              {t('footer.contact_us')}
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}