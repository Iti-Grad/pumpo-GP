import { Box, Typography } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t, lang } = useLanguage();
  const isRTL = lang === 'ar';

  return (
    <Box
      component="footer"
      sx={{
        direction: isRTL ? 'rtl' : 'ltr',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexDirection: isRTL ? 'row-reverse' : 'row',
        px: 3, py: 2,
        backgroundColor: 'background.paper',
        borderTop: '1px solid #222',
        width: '100%',
      }}
    >
      <Typography sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '2px', fontSize: 14 }}>
        {t('footer.brand')}
      </Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 11, letterSpacing: '2px' }}>
        {t('footer.copyright')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 2.5, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        {['footer.privacy', 'footer.terms', 'footer.contact'].map((key) => (
          <Typography
            key={key}
            component="a"
            href="#"
            sx={{ color: 'text.secondary', fontSize: 11, letterSpacing: '2px', textDecoration: 'none', '&:hover': { color: 'text.primary' } }}
          >
            {t(key)}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}