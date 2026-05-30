import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const Unauthorized = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        gap: 3,
        px: 2,
      }}
    >
      {/* Big 403 */}
      <Typography
        sx={{
          fontSize: { xs: '6rem', md: '10rem' },
          fontWeight: 900,
          fontFamily: FONT,
          letterSpacing: -4,
          lineHeight: 1,
          color: getLimeAlpha(isDark, 0.08),
          userSelect: 'none',
        }}
      >
        403
      </Typography>

      {/* Accent line */}
      <Box
        sx={{
          width: 48,
          height: 3,
          borderRadius: 2,
          bgcolor: getAccentColor(isDark),
          boxShadow: `0 0 12px ${getLimeAlpha(isDark, 0.5)}`,
        }}
      />

      <Box sx={{ textAlign: 'center', maxWidth: 420 }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 1, mb: 1.5 }}
        >
          ACCESS DENIED
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: 'text.disabled', lineHeight: 1.8, fontFamily: FONT, letterSpacing: 0.3 }}
        >
          You don't have permission to view this page.
          Contact your administrator if you think this is a mistake.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
        <Button
          variant="outlined"
          onClick={() => navigate(-1)}
          sx={{
            fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.72rem',
            borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary',
            '&:hover': { borderColor: getAccentColor(isDark), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.06) },
          }}
        >
          GO BACK
        </Button>
        <Button
          variant="contained"
          onClick={() => navigate('/login')}
          sx={{
            bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white',
            fontFamily: FONT, fontWeight: 900, letterSpacing: 1.5, fontSize: '0.72rem',
            borderRadius: 1.5, boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.25)}`,
            '&:hover': { bgcolor: getAccentColor(isDark), boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.4)}` },
          }}
        >
          LOGIN
        </Button>
      </Box>
    </Box>
  );
};

export default Unauthorized;