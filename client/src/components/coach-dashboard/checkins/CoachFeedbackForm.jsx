import { Box, Typography, Button, TextField } from '@mui/material';
import { Send } from '@mui/icons-material';
import { getGlowStripe, getLimeAlpha } from '../../../theme/glowStripe';

import { useLanguage } from '../../../context/LanguageContext';

/**
 * Props:
 *  clientName       — display name string
 *  feedback         — string (controlled)
 *  onFeedbackChange — (value: string) => void
 *  isSubmitting     — bool
 *  onSubmit         — () => void
 *  isDark, accent
 */
const CoachFeedbackForm = ({ clientName, feedback, onFeedbackChange, isSubmitting, onSubmit, isDark, accent }) => {
  const { t } = useLanguage();

  return (
    <Box sx={{
      ...getGlowStripe(isDark),
      border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
      borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper',
      transition: 'border-color 0.3s',
      '&:hover': { borderColor: getLimeAlpha(isDark, 0.35) },
    }}>
      {/* Title bar */}
      <Box sx={{ p: 2, bgcolor: getLimeAlpha(isDark, 0.03), borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ p: 0.7, bgcolor: accent, borderRadius: 1.5, display: 'flex' }}>
          <Send sx={{ fontSize: 14, color: isDark ? '#0A0A0A' : 'white', transform: 'rotate(-45deg)' }} />
        </Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, letterSpacing: 1, fontSize: '0.82rem' }}>
          {t('coach.checkins.feedback_response')} — {clientName}
        </Typography>
      </Box>

      <Box sx={{ p: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={4}
          value={feedback}
          onChange={(e) => onFeedbackChange(e.target.value)}
          placeholder={t('progress.feedback_placeholder')}
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
              fontSize: '0.85rem', fontWeight: 500,
              '& fieldset': { borderColor: 'rgba(255,255,255,0.07)' },
              '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.25) },
              '&.Mui-focused fieldset': { borderColor: accent, boxShadow: `0 0 0 3px ${getLimeAlpha(isDark, 0.08)}` },
            },
          }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mt: 2 }}>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{t('progress.feedback_note')}</Typography>
          <Button
            variant="contained"
            disabled={isSubmitting || !feedback.trim()}
            onClick={onSubmit}
            sx={{
              bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
              fontWeight: 900, letterSpacing: 1.5, fontSize: '0.72rem',
              borderRadius: 1.5, px: 3,
              boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.25)}`,
              '&:hover': { bgcolor: accent, boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.4)}` },
            }}
          >
            {isSubmitting ? '...' : t('coach.checkins.send_response')}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default CoachFeedbackForm;
