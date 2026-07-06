import { Box, Typography, Stack, Container, Grid, Link, IconButton } from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import FacebookIcon from '@mui/icons-material/Facebook';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

const MotionBox = motion.create(Box);

export default function LandingFooter() {
  const { t, isRTL } = useLanguage();

  const menuItems = [
    t('landing.footer.menu_programs'),
    t('landing.footer.menu_coaches'),
    t('landing.footer.menu_pricing'),
    t('landing.footer.menu_about'),
  ];

  const legalItems = [
    t('landing.footer.legal_privacy'),
    t('landing.footer.legal_terms'),
    t('landing.footer.legal_cookies'),
  ];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ py: { xs: 5, md: 6 }, borderTop: '1px solid rgba(255,255,255,0.05)', bgcolor: '#0A0A0A' }}>
      <Container maxWidth="lg">
        <Grid container spacing={4}>

          {/* Column 1 — Brand */}
          <Grid item xs={12} md={4}>
            <MotionBox
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0, ease: [0.4, 0, 0.2, 1] }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: 'primary.main',
                  fontWeight: 900,
                  mb: 1.5,
                  fontStyle: 'italic',
                  letterSpacing: 1,
                  textShadow: '0 0 20px rgba(198, 241, 53, 0.6), 0 0 40px rgba(198, 241, 53, 0.5)',
                }}
              >
                {t('landing.footer.brand')}
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.5)', mb: 1.5, lineHeight: 1.6, fontSize: '0.85rem' }}>
                {t('landing.footer.desc')}
              </Typography>
              <Stack direction="row" spacing={2}>
                <IconButton sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.05)', '&:hover': { bgcolor: 'primary.main', color: 'black' } }}><InstagramIcon /></IconButton>
                <IconButton sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.05)', '&:hover': { bgcolor: 'primary.main', color: 'black' } }}><TwitterIcon /></IconButton>
                <IconButton sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.05)', '&:hover': { bgcolor: 'primary.main', color: 'black' } }}><FacebookIcon /></IconButton>
              </Stack>
            </MotionBox>
          </Grid>

          {/* Column 2 — Menu */}
          <Grid item xs={6} md={2}>
            <MotionBox
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            >
              <Typography sx={{ fontWeight: 900, mb: 1.5, fontSize: '0.7rem', letterSpacing: 2, color: 'white' }}>
                {t('landing.footer.menu_title')}
              </Typography>
              <Stack spacing={2}>
                {menuItems.map((item) => (
                  <Link key={item} href="#" sx={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.9rem', '&:hover': { color: 'white' } }}>
                    {item}
                  </Link>
                ))}
              </Stack>
            </MotionBox>
          </Grid>

          {/* Column 3 — Legal */}
          <Grid item xs={6} md={2}>
            <MotionBox
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
            >
              <Typography sx={{ fontWeight: 900, mb: 1.5, fontSize: '0.7rem', letterSpacing: 2, color: 'white' }}>
                {t('landing.footer.legal_title')}
              </Typography>
              <Stack spacing={2}>
                {legalItems.map((item) => (
                  <Link key={item} href="#" sx={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.9rem', '&:hover': { color: 'white' } }}>
                    {item}
                  </Link>
                ))}
              </Stack>
            </MotionBox>
          </Grid>

          {/* Column 4 — Newsletter */}
          <Grid item xs={12} md={4}>
            <MotionBox
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <Typography sx={{ fontWeight: 900, mb: 1.5, fontSize: '0.7rem', letterSpacing: 2, color: 'white' }}>
                {t('landing.footer.newsletter_title')}
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.5)', mb: 1.5, fontSize: '0.9rem' }}>
                {t('landing.footer.newsletter_desc')}
              </Typography>
              <Box sx={{
                p: 0.5, borderRadius: 10, display: 'flex',
                bgcolor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                '&:focus-within': { borderColor: 'primary.main' }
              }}>
                <Box
                  component="input"
                  placeholder={t('landing.footer.newsletter_placeholder')}
                  sx={{ flex: 1, bgcolor: 'transparent', border: 'none', color: 'white', px: 2, outline: 'none', fontSize: '0.9rem' }}
                />
                <Box component="button" sx={{
                  borderRadius: 10, bgcolor: 'primary.main', color: 'black',
                  fontWeight: 900, px: 3, py: 1, border: 'none', cursor: 'pointer',
                  transition: '0.2s', '&:hover': { opacity: 0.8 }
                }}>
                  {t('landing.footer.newsletter_btn')}
                </Box>
              </Box>
            </MotionBox>
          </Grid>

        </Grid>

        {/* Copyright */}
        <MotionBox
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          sx={{ mt: { xs: 4, md: 5 }, pt: 3, borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}
        >
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', letterSpacing: 2, fontWeight: 700 }}>
            {t('landing.footer.copyright')}
          </Typography>
        </MotionBox>

      </Container>
    </Box>
  );
}