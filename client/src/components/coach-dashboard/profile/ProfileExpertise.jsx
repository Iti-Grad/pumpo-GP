import { Box, TextField, Typography } from '@mui/material';
import { getGlowStripe } from '../../../theme/glowStripe';
import ChipInput from './ChipInput';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionTitle = ({ children }) => (
  <Typography sx={{ fontWeight: 900, fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT, letterSpacing: 2.5, textTransform: 'uppercase', mb: 2 }}>
    {children}
  </Typography>
);

export default function ProfileExpertise({ data, onChange, accent, isDark, isRTL, t }) {
  return (
    <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 3, bgcolor: 'background.paper' }}>
      <SectionTitle>{t('coach.profile.section_expertise')}</SectionTitle>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <TextField
          label={t('coach.profile.field_experience')}
          type="number"
          value={data.experience || ''}
          onChange={(e) => onChange('experience', e.target.value ? Number(e.target.value) : '')}
          size="small"
          inputProps={{ min: 0, max: 60, dir: 'ltr' }}
          InputProps={{ endAdornment: <Typography sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.72rem', whiteSpace: 'nowrap', ml: 1 }}>years</Typography> }}
          sx={{
            width: 180,
            '& .MuiOutlinedInput-root': { fontFamily: FONT, fontSize: '0.82rem', borderRadius: 2, '&:hover fieldset': { borderColor: `${accent}60` }, '&.Mui-focused fieldset': { borderColor: accent } },
            '& .MuiInputLabel-root': { fontFamily: FONT, fontSize: '0.78rem' },
            '& .MuiInputLabel-root.Mui-focused': { color: accent },
          }}
        />

        <ChipInput
          label={t('coach.profile.field_certifications')}
          value={data.certifications || []}
          onChange={(val) => onChange('certifications', val)}
          placeholder={t('coach.profile.field_certifications_hint')}
          accent={accent}
          isDark={isDark}
          isRTL={isRTL}
        />

        <ChipInput
          label={t('coach.profile.field_specializations')}
          value={data.specializations || []}
          onChange={(val) => onChange('specializations', val)}
          placeholder={t('coach.profile.field_specializations_hint')}
          accent={accent}
          isDark={isDark}
          isRTL={isRTL}
        />
      </Box>
    </Box>
  );
}
