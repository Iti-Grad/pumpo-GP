import { useRef } from 'react';
import { Avatar, Box, CircularProgress, IconButton, Typography } from '@mui/material';
import { CameraAlt as CameraIcon } from '@mui/icons-material';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export default function ProfileAvatarSection({ profile, accent, isDark, isSaving, onUpload, t }) {
  const fileRef = useRef(null);

  const name     = profile?.fullName || '?';
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 3 }}>
      <Box sx={{ position: 'relative' }}>
        <Avatar
          src={profile?.avatar || undefined}
          sx={{
            width: 96, height: 96,
            border: `2.5px solid ${accent}`,
            boxShadow: `0 0 20px ${accent}30`,
            bgcolor: `${accent}18`,
            color: accent,
            fontSize: '1.8rem',
            fontWeight: 900,
            fontFamily: FONT,
          }}
        >
          {!profile?.avatar && initials}
        </Avatar>

        <IconButton
          onClick={() => fileRef.current?.click()}
          disabled={isSaving}
          size="small"
          sx={{
            position: 'absolute', bottom: 0, right: 0,
            width: 28, height: 28,
            bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
            border: '2px solid', borderColor: 'background.paper',
            '&:hover': { bgcolor: accent, opacity: 0.9 },
            '&:disabled': { bgcolor: 'action.disabled' },
          }}
        >
          {isSaving
            ? <CircularProgress size={12} sx={{ color: isDark ? '#0A0A0A' : 'white' }} />
            : <CameraIcon sx={{ fontSize: 14 }} />
          }
        </IconButton>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
        />
      </Box>

      <Box sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontWeight: 900, fontSize: '1rem', fontFamily: FONT, lineHeight: 1 }}>
          {name}
        </Typography>
        <Typography sx={{ fontSize: '0.62rem', color: 'text.disabled', fontFamily: FONT, mt: 0.3 }}>
          {t('coach.profile.avatar_hint')}
        </Typography>
      </Box>
    </Box>
  );
}
