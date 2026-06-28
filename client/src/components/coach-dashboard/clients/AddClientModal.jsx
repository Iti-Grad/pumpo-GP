import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Box,
  IconButton,
  useTheme,
  Fade,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import {
  Close as CloseIcon,
  Email as EmailIcon,
  PersonAdd as PersonAddIcon,
  Bolt as BoltIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import useClientsStore from '../../../store/coach/clients/clientsStore';

const AddClientModal = ({ open, onClose }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // ── store ──
  const linkClient = useClientsStore((state) => state.linkClient);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter a client email');
      return;
    }

    setLoading(true);
    try {
      // call real API via store
      await linkClient(email);

      toast.success(`Invitation sent to ${email}`, {
        icon: '🚀',
        style: {
          borderRadius: '8px',
          background: isDark ? '#1e293b' : '#fff',
          color: theme.palette.text.primary,
          border: `1px solid ${theme.palette.primary.main}`,
        },
      });

      // refresh clients list after linking
      fetchClients({ page: 1, limit: 5 });

      setEmail('');
      onClose();
    } catch (err) {
      const message = err?.message || 'Failed to add client';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Fade}
      transitionDuration={400}
      PaperProps={{
        sx: {
          borderRadius: 3,
          bgcolor: 'background.paper',
          backgroundImage: 'none',
          boxShadow: isDark ? '0 25px 50px rgba(0,0,0,0.6)' : '0 25px 50px rgba(0,0,0,0.15)',
          width: '100%',
          maxWidth: 440,
          overflow: 'hidden',
          border: '1px solid rgba(198,241,53,0.15)',
        }
      }}
    >
      {/* lime top stripe */}
      <Box sx={{ height: 2, background: 'linear-gradient(90deg, transparent 0%, rgba(198,241,53,0.6) 50%, transparent 100%)', width: '100%' }} />

      <DialogTitle sx={{ p: 3, pb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            p: 0.8,
            borderRadius: 1.5,
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 14px rgba(198,241,53,0.4)`,
          }}>
            <PersonAddIcon sx={{ color: isDark ? '#0A0A0A' : 'white', fontSize: 18 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 900, letterSpacing: 1, lineHeight: 1, fontSize: '0.9rem', fontFamily: '"Barlow Condensed", "Oswald", sans-serif' }}>
              ADD NEW ATHLETE
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem', letterSpacing: 1.5, fontFamily: '"Barlow Condensed", sans-serif' }}>
              LINK TO COACHING PROFILE
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 1.5,
            color: 'text.disabled',
            '&:hover': { borderColor: 'error.main', color: 'error.main', bgcolor: 'rgba(239,68,68,0.06)' },
          }}
        >
          <CloseIcon sx={{ fontSize: 14 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, pt: 1.5 }}>
        <Typography variant="body2" sx={{ color: 'text.disabled', mb: 3, lineHeight: 1.7, fontSize: '0.82rem' }}>
          Enter the email address of the athlete you want to link. They must have an active Pumpo account.
        </Typography>

        <form id="add-client-form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            placeholder="athlete@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            variant="outlined"
            autoFocus
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon sx={{ color: 'primary.main', fontSize: 18 }} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '0.85rem',
                '& fieldset': { borderColor: 'rgba(198,241,53,0.15)' },
                '&:hover fieldset': { borderColor: 'rgba(198,241,53,0.35)' },
                '&.Mui-focused fieldset': { borderColor: 'primary.main', boxShadow: '0 0 0 3px rgba(198,241,53,0.1)' },
              },
            }}
          />
        </form>

        <Box sx={{ mt: 2.5, p: 2, borderRadius: 2, bgcolor: 'rgba(198,241,53,0.05)', border: '1px solid rgba(198,241,53,0.15)', display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <BoltIcon sx={{ color: 'primary.main', fontSize: 16, mt: 0.2, flexShrink: 0 }} />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.6, fontSize: '0.75rem' }}>
            Once linked, you'll be able to track their performance, prescribe workouts, and monitor their nutrition in real-time.
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1.5, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            borderRadius: 1.5,
            fontWeight: 800,
            px: 3,
            border: '1px solid rgba(255,255,255,0.07)',
            color: 'text.disabled',
            fontFamily: '"Barlow Condensed", sans-serif',
            letterSpacing: 1.5,
            fontSize: '0.7rem',
            '&:hover': { borderColor: 'rgba(255,255,255,0.15)', color: 'text.secondary' },
          }}
        >
          CANCEL
        </Button>
        <Button
          form="add-client-form"
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{
            borderRadius: 1.5,
            fontWeight: 900,
            px: 4,
            py: 1.2,
            bgcolor: 'primary.main',
            color: isDark ? '#0A0A0A' : 'white',
            fontFamily: '"Barlow Condensed", sans-serif',
            letterSpacing: 1.5,
            fontSize: '0.7rem',
            boxShadow: '0 8px 20px rgba(198,241,53,0.3)',
            '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.45)' },
            minWidth: 140,
          }}
        >
          {loading
            ? <CircularProgress size={20} sx={{ color: isDark ? '#0A0A0A' : 'white' }} />
            : 'SEND INVITE'
          }
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddClientModal;