import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { Dialog, DialogContent, Box, Typography, Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { getAccentColor, getLimeAlpha } from '../theme/glowStripe';

const ConfirmDialogContext = createContext(null);

const TYPE_COLORS = {
  danger:  { color: '#f44336', bg: 'rgba(244,67,54,0.1)',  border: 'rgba(244,67,54,0.25)',  textColor: '#fff' },
  warning: { color: '#ff9800', bg: 'rgba(255,152,0,0.1)', border: 'rgba(255,152,0,0.25)',  textColor: '#000' },
};

const DEFAULT_ICON = { danger: 'warning_amber', warning: 'report_problem', info: 'help_outline' };

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const MatIcon = ({ name, size = '1.5rem', color }) => (
  <span className="material-icons" style={{ fontSize: size, color, lineHeight: 1, display: 'block' }}>
    {name}
  </span>
);

export function ConfirmDialogProvider({ children }) {
  const [state, setState] = useState({ open: false });
  const resolveRef = useRef(null);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setState({ open: true, ...options });
    });
  }, []);

  const close = (result) => {
    setState(s => ({ ...s, open: false }));
    resolveRef.current?.(result);
  };

  const type      = state.type ?? 'danger';
  const iconName  = state.icon ?? DEFAULT_ICON[type] ?? 'warning_amber';
  const typeColor = type === 'info'
    ? { color: getAccentColor(isDark), bg: getLimeAlpha(isDark, 0.1), border: getLimeAlpha(isDark, 0.25), textColor: isDark ? '#0A0A0A' : '#fff' }
    : (TYPE_COLORS[type] ?? TYPE_COLORS.danger);

  return (
    <ConfirmDialogContext.Provider value={confirm}>
      {children}

      <Dialog
        open={!!state.open}
        onClose={() => close(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
            borderRadius: 2,
            boxShadow: `0 0 0 1px ${getLimeAlpha(isDark, 0.08)}, 0 24px 48px rgba(0,0,0,0.5)`,
            overflow: 'hidden',
          },
        }}
        slotProps={{
          backdrop: {
            sx: {
              backdropFilter: 'blur(5px) brightness(0.55)',
              backgroundColor: 'rgba(0,0,0,0.45)',
            },
          },
        }}
      >
        {/* top stripe */}
        <Box sx={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '3px', zIndex: 1,
          background: `linear-gradient(90deg, transparent, ${typeColor.color}, transparent)`,
        }} />

        <DialogContent sx={{ pt: 4, px: 3.5, pb: 3 }}>
          {/* icon badge */}
          <Box sx={{
            width: 52, height: 52, borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: typeColor.bg, border: `1px solid ${typeColor.border}`, mb: 2.5,
          }}>
            <MatIcon name={iconName} color={typeColor.color} />
          </Box>

          <Typography sx={{
            fontFamily: FONT, fontWeight: 800, fontSize: '1rem',
            letterSpacing: '2px', textTransform: 'uppercase', mb: 1.25,
            color: 'text.primary',
          }}>
            {state.title}
          </Typography>

          <Typography sx={{
            fontFamily: FONT, fontSize: '0.82rem', color: 'text.secondary',
            lineHeight: 1.7, fontWeight: 500, mb: 3.5,
          }}>
            {state.message}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1.25, justifyContent: 'flex-end' }}>
            <Button
              variant="outlined"
              onClick={() => close(false)}
              sx={{
                fontFamily: FONT, fontWeight: 700, fontSize: '0.72rem',
                letterSpacing: '1px', borderRadius: 1, textTransform: 'uppercase',
                color: 'text.secondary', borderColor: 'divider',
                '&:hover': { borderColor: 'text.secondary', color: 'text.primary', bgcolor: 'rgba(255,255,255,0.04)' },
              }}
            >
              {state.cancelText ?? 'Cancel'}
            </Button>

            <Button
              variant="contained"
              onClick={() => close(true)}
              startIcon={<MatIcon name={iconName} size="0.95rem" color={typeColor.textColor} />}
              sx={{
                fontFamily: FONT, fontWeight: 700, fontSize: '0.72rem',
                letterSpacing: '1px', borderRadius: 1, textTransform: 'uppercase',
                bgcolor: typeColor.color, color: typeColor.textColor,
                boxShadow: 'none',
                '&:hover': { bgcolor: typeColor.color, filter: 'brightness(0.85)', boxShadow: 'none' },
              }}
            >
              {state.confirmText ?? 'Confirm'}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </ConfirmDialogContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmDialogContext);
