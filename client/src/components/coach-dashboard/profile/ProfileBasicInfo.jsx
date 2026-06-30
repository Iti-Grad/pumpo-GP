import { Box, MenuItem, Select, TextField, Typography } from '@mui/material';
import { getGlowStripe } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const fieldSx = (accent) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: FONT, fontSize: '0.82rem', borderRadius: 2,
    '&:hover fieldset': { borderColor: `${accent}60` },
    '&.Mui-focused fieldset': { borderColor: accent },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: accent },
  '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.78rem' },
});

const SectionTitle = ({ children }) => (
  <Typography sx={{ fontWeight: 900, fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT, letterSpacing: 2.5, textTransform: 'uppercase', mb: 2 }}>
    {children}
  </Typography>
);

export default function ProfileBasicInfo({ data, onChange, accent, isDark, isRTL, t }) {
  const sx = fieldSx(accent);

  return (
    <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 3, bgcolor: 'background.paper' }}>
      <SectionTitle>{t('coach.profile.section_basic')}</SectionTitle>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label={t('coach.profile.field_fullname')}
          value={data.fullName || ''}
          onChange={(e) => onChange('fullName', e.target.value)}
          fullWidth size="small"
          inputProps={{ dir: isRTL ? 'rtl' : 'ltr' }}
          sx={sx}
        />

        <TextField
          label={t('coach.profile.field_bio')}
          value={data.bio || ''}
          onChange={(e) => onChange('bio', e.target.value)}
          fullWidth multiline rows={4}
          placeholder={t('coach.profile.field_bio_hint')}
          inputProps={{ dir: isRTL ? 'rtl' : 'ltr', maxLength: 1000 }}
          helperText={`${(data.bio || '').length}/1000`}
          FormHelperTextProps={{ sx: { fontFamily: FONT, fontSize: '0.6rem', textAlign: isRTL ? 'right' : 'left' } }}
          sx={sx}
        />

        <TextField
          label={t('coach.profile.field_fitness_goal')}
          value={data.fitnessGoal || ''}
          onChange={(e) => onChange('fitnessGoal', e.target.value)}
          fullWidth size="small"
          inputProps={{ dir: isRTL ? 'rtl' : 'ltr' }}
          sx={sx}
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          <Box>
            <Typography sx={{ fontSize: '0.62rem', fontWeight: 800, color: 'text.disabled', fontFamily: FONT, letterSpacing: 1.5, textTransform: 'uppercase', mb: 0.8 }}>
              {t('coach.profile.field_gender')}
            </Typography>
            <Select
              value={data.gender || ''}
              onChange={(e) => onChange('gender', e.target.value)}
              displayEmpty fullWidth size="small"
              sx={{ fontFamily: FONT, fontSize: '0.82rem', borderRadius: 2, '& fieldset': { transition: 'border-color 0.15s' }, '&:hover fieldset': { borderColor: `${accent}60` }, '&.Mui-focused fieldset': { borderColor: accent } }}
            >
              <MenuItem value="" sx={{ fontFamily: FONT, fontSize: '0.82rem' }}>—</MenuItem>
              <MenuItem value="Male"   sx={{ fontFamily: FONT, fontSize: '0.82rem' }}>Male</MenuItem>
              <MenuItem value="Female" sx={{ fontFamily: FONT, fontSize: '0.82rem' }}>Female</MenuItem>
              <MenuItem value="Other"  sx={{ fontFamily: FONT, fontSize: '0.82rem' }}>Other</MenuItem>
            </Select>
          </Box>

          <TextField
            label={t('coach.profile.field_age')}
            type="number"
            value={data.age || ''}
            onChange={(e) => onChange('age', e.target.value ? Number(e.target.value) : '')}
            fullWidth size="small"
            inputProps={{ min: 18, max: 80, dir: 'ltr' }}
            sx={sx}
          />
        </Box>

        <TextField
          label={t('coach.profile.field_phone')}
          value={data.phoneNumber || ''}
          onChange={(e) => onChange('phoneNumber', e.target.value)}
          fullWidth size="small"
          inputProps={{ dir: 'ltr' }}
          sx={sx}
        />
      </Box>
    </Box>
  );
}
