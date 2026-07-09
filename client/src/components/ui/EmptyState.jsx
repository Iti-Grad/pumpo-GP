import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { FONT } from '../../theme/glowStripe';

/**
 * Shared empty-state placeholder for API-backed lists and panels.
 * Renders nothing while data is still loading — pass `loading` to guard.
 */
const EmptyState = ({ icon, title, subtitle, action, loading = false, compact = false, sx = {} }) => {
  if (loading) return null;

  const IconComp = icon || <InboxOutlinedIcon sx={{ fontSize: compact ? 28 : 40 }} />;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        py: compact ? 3 : 6,
        px: 2,
        gap: 1,
        color: 'text.disabled',
        ...sx,
      }}
    >
      {IconComp}
      <Typography
        sx={{
          fontFamily: FONT,
          fontWeight: 700,
          letterSpacing: 1,
          fontSize: compact ? '0.8rem' : '0.95rem',
          color: 'text.secondary',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" sx={{ color: 'text.disabled', maxWidth: 360 }}>
          {subtitle}
        </Typography>
      )}
      {action && <Box sx={{ mt: 1 }}>{action}</Box>}
    </Box>
  );
};

export default EmptyState;
