import { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { HideImageOutlined as NoImageIcon } from '@mui/icons-material';
import { getGlowStripe, getLimeAlpha } from '../../../theme/glowStripe';
import { useLanguage } from '../../../context/LanguageContext';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

/**
 * Props:
 *  progressPhotos — array from GET /progress?userId=...
 *                   each item: { frontImage, sideImage, backImage }
 *  clientName     — display name string
 *  isDark, accent
 */
const ProgressPhotos = ({ progressPhotos, clientName, isDark, accent }) => {
  const { t } = useLanguage();
  const [photoView, setPhotoView] = useState('front');

  const latestPhoto = progressPhotos?.[0];
  const photoUrl = latestPhoto?.[`${photoView}Image`];

  const views = [
    { label: t('coach.checkins.front'), key: 'front' },
    { label: t('coach.checkins.side'), key: 'side' },
    { label: t('coach.checkins.back'), key: 'back' },
  ];

  return (
    <Box sx={{
      ...getGlowStripe(isDark), p: 2.5,
      border: '1px solid', borderColor: 'divider', borderRadius: 3,
      bgcolor: 'background.paper', transition: 'border-color 0.3s',
      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase' }}>
          {t('coach.checkins.photos')}
        </Typography>
        <Box sx={{ display: 'flex', bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 1.5, p: 0.5, gap: 0.5 }}>
          {views.map(({ label, key }) => (
            <Button
              key={key}
              size="small"
              onClick={() => setPhotoView(key)}
              sx={{
                fontSize: '0.6rem', fontWeight: 900, fontFamily: FONT, letterSpacing: 1, minWidth: 50,
                color: photoView === key ? accent : 'text.disabled',
                bgcolor: photoView === key ? getLimeAlpha(isDark, 0.08) : 'transparent',
                borderRadius: 1,
                border: photoView === key ? `1px solid ${getLimeAlpha(isDark, 0.2)}` : '1px solid transparent',
                '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) },
              }}
            >
              {label}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Photo or empty state */}
      {photoUrl ? (
        <Box
          component="img"
          src={photoUrl}
          alt={`${photoView} progress photo`}
          sx={{ width: '100%', height: 420, objectFit: 'cover', borderRadius: 2 }}
        />
      ) : (
        <Box sx={{
          position: 'relative', height: 420, borderRadius: 2, overflow: 'hidden',
          bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)',
          border: '1px solid', borderColor: 'divider',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5,
        }}>
          {/* grid pattern overlay */}
          <Box sx={{
            position: 'absolute', inset: 0,
            backgroundImage: `linear-gradient(${getLimeAlpha(isDark, 0.04)} 1px, transparent 1px), linear-gradient(90deg, ${getLimeAlpha(isDark, 0.04)} 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }} />

          <NoImageIcon sx={{ fontSize: '4rem', color: getLimeAlpha(isDark, 0.18), position: 'relative' }} />

          <Box sx={{ textAlign: 'center', position: 'relative' }}>
            <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '0.9rem', letterSpacing: 2.5, textTransform: 'uppercase', color: 'text.secondary', display: 'block' }}>
              No Photo Added
            </Typography>
            <Typography sx={{ fontFamily: FONT, fontSize: '0.68rem', color: 'text.disabled', mt: 0.5, letterSpacing: 0.5 }}>
              {clientName && clientName !== '—' ? clientName : 'This client'} hasn't submitted photos yet
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ProgressPhotos;
