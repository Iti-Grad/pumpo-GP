import { Box, Typography, Link, Container } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { useThemeMode } from '../../context/ThemeContext';
import { getLimeAlpha } from '../../theme/glowStripe';

export default function Footer() {
  const { t, isRTL } = useLanguage();
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        py: 2,
        px: 2,
        mt: 'auto',
        backgroundColor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        // نفس الـ power stripe بتاع الـ Navbar بس في الأسفل
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, transparent 0%, ${getLimeAlpha(isDark, 0.6)} 50%, transparent 100%)`,
          pointerEvents: 'none',
        },
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          {/* Copyright */}
          <Typography
            variant="caption"
            sx={{
              color: 'text.disabled',
              fontWeight: 700,
              letterSpacing: 1.5,
              fontSize: '0.65rem',
              fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
              textTransform: 'uppercase',
              textAlign: isRTL ? 'right' : 'left',
            }}
          >
            © {currentYear}{' '}
            <Box
              component="span"
              sx={{
                color: 'primary.main',
                fontWeight: 900,
                fontStyle: 'italic',
                textShadow: `0 0 12px ${getLimeAlpha(isDark, 0.35)}`,
              }}
            >
              PUMPO
            </Box>
            {'. '}
            {t('footer.all_rights_reserved')}
          </Typography>

          {/* Links */}
          <Box sx={{ display: 'flex', gap: 3 }}>
            {[
              { label: t('footer.privacy_policy'), href: '#' },
              { label: t('footer.terms_of_service'), href: '#' },
              { label: t('footer.contact_us'), href: '#' },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                underline="none"
                sx={{
                  color: 'text.disabled',
                  fontWeight: 700,
                  fontSize: '0.65rem',
                  letterSpacing: 1.5,
                  fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
                  textTransform: 'uppercase',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: 'primary.main',
                  },
                }}
              >
                {link.label}
              </Link>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}