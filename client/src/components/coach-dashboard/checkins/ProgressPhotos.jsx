import { useState } from 'react';
import { Box, Typography, Avatar, Button } from '@mui/material';
import { PhotoCameraOutlined as CameraIcon } from '@mui/icons-material';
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
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          height: 420, borderRadius: 2, border: '1px dashed', borderColor: 'divider',
          bgcolor: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.01)',
          gap: 2,
        }}>
          <Avatar
            sx={{
              width: 72, height: 72,
              bgcolor: getLimeAlpha(isDark, 0.08),
              border: `2px dashed ${getLimeAlpha(isDark, 0.2)}`,
              fontSize: '1.6rem', fontWeight: 900, fontFamily: FONT,
              color: getLimeAlpha(isDark, 0.4),
            }}
          >
            {clientName && clientName !== '—'
              ? clientName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
              : <CameraIcon sx={{ fontSize: 32, opacity: 0.3 }} />}
          </Avatar>

          <Box sx={{ p: 1.2, borderRadius: '50%', bgcolor: getLimeAlpha(isDark, 0.06), border: `1px solid ${getLimeAlpha(isDark, 0.12)}`, display: 'flex' }}>
            <CameraIcon sx={{ fontSize: 22, color: getLimeAlpha(isDark, 0.35) }} />
          </Box>

          <Box sx={{ textAlign: 'center', px: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: FONT, letterSpacing: 1.5, fontWeight: 800, fontSize: '0.7rem', display: 'block', mb: 0.8 }}>
              NO PROGRESS PHOTOS
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.65rem', lineHeight: 1.6, display: 'block' }}>
              {clientName && clientName !== '—' ? clientName : 'This client'} hasn't submitted any progress photos yet.
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.6rem', opacity: 0.6, display: 'block', mt: 0.4 }}>
              Photos will appear here once uploaded via the client app.
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ProgressPhotos;
