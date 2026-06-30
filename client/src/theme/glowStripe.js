export const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export const getAccentColor = (isDark) =>
  isDark ? '#C6F135' : '#0e8049';

export const getLimeAlpha = (isDark, opacity) =>
  isDark
    ? `rgba(198,241,53,${opacity})`
    : `rgba(14,128,73,${opacity})`;

export const getGlowStripe = (isDark) => ({
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '2px',
    background: `linear-gradient(90deg, transparent 0%, ${getLimeAlpha(isDark, 0.6)} 50%, transparent 100%)`,
    pointerEvents: 'none',
  },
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
});

// backward compatibility — static for  dark mode only
export const glowStripe = getGlowStripe(true);