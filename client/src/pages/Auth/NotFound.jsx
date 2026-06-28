import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const RunnerSVG = ({ accent, glow }) => (
  <svg viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs>
      <filter id="runner-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* motion lines */}
    <line x1="8"  y1="122" x2="52" y2="122" stroke={accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
    <line x1="4"  y1="142" x2="46" y2="142" stroke={accent} strokeWidth="2"   strokeLinecap="round" opacity="0.25" />
    <line x1="12" y1="102" x2="50" y2="102" stroke={accent} strokeWidth="1.5" strokeLinecap="round" opacity="0.15" />

    {/* ground shadow */}
    <ellipse cx="158" cy="258" rx="62" ry="7" fill={accent} opacity="0.08" />

    {/* ground line */}
    <line x1="78" y1="252" x2="238" y2="252" stroke={accent} strokeWidth="1.5" opacity="0.18" />

    <g filter="url(#runner-glow)">
      {/* head */}
      <circle cx="168" cy="58" r="22" fill={accent} />

      {/* torso */}
      <path d="M 162 80 C 154 104 150 125 156 155" stroke={accent} strokeWidth="11" strokeLinecap="round" />

      {/* front arm — forward + bent up */}
      <path d="M 157 100 L 120 82"  stroke={accent} strokeWidth="8" strokeLinecap="round" />
      <path d="M 120 82  L 105 105" stroke={accent} strokeWidth="7" strokeLinecap="round" />

      {/* back arm — swept back */}
      <path d="M 162 102 L 196 122" stroke={accent} strokeWidth="8" strokeLinecap="round" />
      <path d="M 196 122 L 210 106" stroke={accent} strokeWidth="7" strokeLinecap="round" />

      {/* front leg — stride forward */}
      <path d="M 156 155 L 128 202" stroke={accent} strokeWidth="10" strokeLinecap="round" />
      <path d="M 128 202 L 102 235" stroke={accent} strokeWidth="8"  strokeLinecap="round" />
      <path d="M 102 235 L 82  248" stroke={accent} strokeWidth="7"  strokeLinecap="round" />

      {/* back leg — raised behind */}
      <path d="M 156 155 L 188 188" stroke={accent} strokeWidth="10" strokeLinecap="round" />
      <path d="M 188 188 L 210 162" stroke={accent} strokeWidth="8"  strokeLinecap="round" />
    </g>
  </svg>
);

export default function NotFound() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);
  const glow   = getLimeAlpha(isDark, 0.5);

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'background.default',
      gap: 2,
      px: 2,
      overflow: 'hidden',
      position: 'relative',
    }}>

      {/* athlete + ghost 404 stacked */}
      <Box sx={{ position: 'relative', width: 220, height: 220 }}>
        {/* ghost 404 behind athlete */}
        <Typography sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '9rem',
          fontWeight: 900,
          fontFamily: FONT,
          letterSpacing: -4,
          lineHeight: 1,
          color: getLimeAlpha(isDark, 0.06),
          userSelect: 'none',
          zIndex: 0,
        }}>
          404
        </Typography>

        {/* runner */}
        <Box sx={{ position: 'absolute', inset: 0, zIndex: 1 }}>
          <RunnerSVG accent={accent} glow={glow} />
        </Box>
      </Box>

      {/* accent divider */}
      <Box sx={{
        width: 48, height: 3, borderRadius: 2,
        bgcolor: accent,
        boxShadow: `0 0 12px ${glow}`,
      }} />

      <Box sx={{ textAlign: 'center', maxWidth: 400 }}>
        <Typography variant="h5" sx={{
          fontWeight: 900, fontFamily: FONT, letterSpacing: 2, mb: 1.5,
          textTransform: 'uppercase',
        }}>
          Page Not Found
        </Typography>
        <Typography variant="body2" sx={{
          color: 'text.disabled', lineHeight: 1.8, fontFamily: FONT, letterSpacing: 0.3,
        }}>
          Looks like this page went off-track.
          The URL doesn't exist or has been moved.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
        <Button
          variant="outlined"
          onClick={() => navigate(-1)}
          sx={{
            fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.72rem',
            borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary',
            '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
          }}
        >
          Go Back
        </Button>
        <Button
          variant="contained"
          onClick={() => navigate('/landing')}
          sx={{
            bgcolor: accent, color: isDark ? '#0A0A0A' : '#fff',
            fontFamily: FONT, fontWeight: 900, letterSpacing: 1.5, fontSize: '0.72rem',
            borderRadius: 1.5, boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.25)}`,
            '&:hover': { bgcolor: accent, boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.4)}` },
          }}
        >
          Go Home
        </Button>
      </Box>
    </Box>
  );
}
