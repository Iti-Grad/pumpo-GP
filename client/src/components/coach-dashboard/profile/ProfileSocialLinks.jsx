import { Box, InputAdornment, TextField, Typography } from '@mui/material';
import {
  Instagram as InstagramIcon,
  Twitter as TwitterIcon,
  YouTube as YouTubeIcon,
  Language as WebIcon,
} from '@mui/icons-material';
import { getGlowStripe } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const LINKS = [
  { key: 'instagram', label: 'Instagram', icon: <InstagramIcon sx={{ fontSize: 18, color: '#e1306c' }} />, placeholder: 'instagram.com/yourhandle' },
  { key: 'twitter',   label: 'Twitter / X', icon: <TwitterIcon   sx={{ fontSize: 18, color: '#1da1f2' }} />, placeholder: 'x.com/yourhandle' },
  { key: 'youtube',   label: 'YouTube',  icon: <YouTubeIcon   sx={{ fontSize: 18, color: '#ff0000' }} />, placeholder: 'youtube.com/@channel' },
  { key: 'website',   label: 'Website',  icon: <WebIcon       sx={{ fontSize: 18, color: '#94a3b8' }} />, placeholder: 'yourwebsite.com' },
];

const fieldSx = (accent) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: FONT, fontSize: '0.82rem', borderRadius: 2,
    '&:hover fieldset': { borderColor: `${accent}60` },
    '&.Mui-focused fieldset': { borderColor: accent },
  },
  '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.78rem' },
  '& .MuiInputLabel-root.Mui-focused': { color: accent },
});

export default function ProfileSocialLinks({ data = {}, onChange, accent, isDark, t }) {
  const handleChange = (key, val) => onChange({ ...data, [key]: val });

  return (
    <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 3, bgcolor: 'background.paper' }}>
      <Typography sx={{ fontWeight: 900, fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT, letterSpacing: 2.5, textTransform: 'uppercase', mb: 2 }}>
        {t('coach.profile.section_social')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {LINKS.map(({ key, label, icon, placeholder }) => (
          <TextField
            key={key}
            label={label}
            value={data[key] || ''}
            onChange={(e) => handleChange(key, e.target.value)}
            fullWidth size="small"
            placeholder={placeholder}
            inputProps={{ dir: 'ltr' }}
            InputProps={{ startAdornment: <InputAdornment position="start">{icon}</InputAdornment> }}
            sx={fieldSx(accent)}
          />
        ))}
      </Box>
    </Box>
  );
}
