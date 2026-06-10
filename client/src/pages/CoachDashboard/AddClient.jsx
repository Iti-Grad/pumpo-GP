import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Avatar,
  useTheme,
  InputAdornment,
  Select,
  MenuItem,
  LinearProgress,
} from '@mui/material';
import {
  PhotoCamera,
  InfoOutlined,
  FitnessCenter,
  WaterDrop,
  Bolt,
  Spa,
  ChevronLeft,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children, sx = {} }) => (
  <Typography
    variant="caption"
    sx={{
      fontWeight: 800,
      color: 'text.disabled',
      letterSpacing: 2.5,
      fontSize: '0.62rem',
      fontFamily: FONT,
      textTransform: 'uppercase',
      display: 'block',
      mb: 1.5,
      ...sx,
    }}
  >
    {children}
  </Typography>
);

const fieldSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    fontFamily: FONT,
    fontWeight: 600,
    fontSize: '0.85rem',
    bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
    '& fieldset': { borderColor: getLimeAlpha(isDark, 0.15) },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.35) },
    '&.Mui-focused fieldset': {
      borderColor: getAccentColor(isDark),
      boxShadow: `0 0 0 3px ${getLimeAlpha(isDark, 0.1)}`,
    },
  },
});

const SectionCard = ({ title, children, isDark }) => (
  <Box
    sx={{
      ...getGlowStripe(isDark),
      p: 3,
      mb: 3,
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 3,
      bgcolor: 'background.paper',
      transition: 'border-color 0.3s',
      '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1.5 }}>
      <Box sx={{ width: 3, height: 20, bgcolor: getAccentColor(isDark), borderRadius: 1, boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.6)}` }} />
      <Typography variant="subtitle1" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5 }}>
        {title}
      </Typography>
    </Box>
    {children}
  </Box>
);

const AddClient = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);
  const [goal, setGoal] = useState('fat-loss');

  const goals = [
    { id: 'muscle-gain', label: t('coach.onboarding.goal_muscle_gain'), icon: <FitnessCenter /> },
    { id: 'fat-loss', label: t('coach.onboarding.goal_fat_loss'), icon: <WaterDrop /> },
    { id: 'performance', label: t('coach.onboarding.goal_performance'), icon: <Bolt /> },
    { id: 'wellness', label: t('coach.onboarding.goal_wellness'), icon: <Spa /> },
  ];

  const inputLabel = (label) => (
    <SectionLabel sx={{ mb: 1, textAlign: isRTL ? 'right' : 'left' }}>{label}</SectionLabel>
  );

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>Coach Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1, color: accent }}>
            {t('coach.onboarding.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.disabled', mt: 0.5, fontFamily: FONT, letterSpacing: 0.5 }}>
            {t('coach.onboarding.subtitle')}
          </Typography>
        </Box>
        <Button
          onClick={() => navigate(-1)}
          startIcon={<ChevronLeft />}
          sx={{
            fontWeight: 800,
            fontFamily: FONT,
            letterSpacing: 1.5,
            fontSize: '0.72rem',
            borderRadius: 1.5,
            border: '1px solid rgba(255,255,255,0.07)',
            color: 'text.secondary',
            '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
          }}
        >
          {t('coach.onboarding.back')}
        </Button>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3, maxWidth: 1250, mx: 'auto' }}>
        {/* ── Left Column ── */}
        <Box>
          {/* Personal Info */}
          <SectionCard title={t('coach.onboarding.personal_info')} isDark={isDark}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                {inputLabel(t('coach.onboarding.full_name'))}
                <TextField fullWidth placeholder="e.g. Johnathan Smith" variant="outlined" sx={fieldSx(isDark)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                {inputLabel(t('coach.onboarding.email'))}
                <TextField fullWidth placeholder="john@example.com" variant="outlined" sx={fieldSx(isDark)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                {inputLabel(t('coach.onboarding.phone'))}
                <TextField fullWidth placeholder="+1 (555) 000-0000" variant="outlined" sx={fieldSx(isDark)} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                {inputLabel(t('coach.onboarding.photo'))}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: getLimeAlpha(isDark, 0.06),
                      color: accent,
                      border: `2px dashed ${getLimeAlpha(isDark, 0.3)}`,
                      width: 48,
                      height: 48,
                    }}
                  >
                    <PhotoCamera sx={{ fontSize: 20 }} />
                  </Avatar>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{
                      borderRadius: 1.5,
                      fontFamily: FONT,
                      fontWeight: 800,
                      letterSpacing: 1.5,
                      fontSize: '0.65rem',
                      px: 2.5,
                      border: `1px solid ${getLimeAlpha(isDark, 0.25)}`,
                      color: accent,
                      '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) },
                    }}
                  >
                    {t('coach.onboarding.upload')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </SectionCard>

          {/* Body Metrics */}
          <SectionCard title={t('coach.onboarding.metrics')} isDark={isDark}>
            <Grid container spacing={2.5}>
              {[
                { label: t('coach.onboarding.weight'), default: '00.0', suffix: 'KG' },
                { label: t('coach.onboarding.height'), default: '000', suffix: 'CM' },
                { label: t('coach.onboarding.age'), default: '25', suffix: null },
                { label: t('coach.onboarding.body_fat'), default: '15.0', suffix: '%' },
              ].map((field, i) => (
                <Grid size={{ xs: 6, sm: 3 }} key={i}>
                  {inputLabel(field.label)}
                  <TextField
                    fullWidth
                    defaultValue={field.default}
                    InputProps={field.suffix ? {
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: accent, fontSize: '0.65rem' }}>
                            {field.suffix}
                          </Typography>
                        </InputAdornment>
                      ),
                    } : undefined}
                    sx={fieldSx(isDark)}
                  />
                </Grid>
              ))}
            </Grid>
          </SectionCard>

          {/* Program & Assignment */}
          <SectionCard title={t('coach.onboarding.program')} isDark={isDark}>
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
              {[
                { label: t('coach.onboarding.workout_template'), placeholder: t('coach.onboarding.select_program') },
                { label: t('coach.onboarding.meal_tier'), placeholder: t('coach.onboarding.select_tier') },
              ].map((field, i) => (
                <Grid size={{ xs: 12, sm: 4 }} key={i}>
                  {inputLabel(field.label)}
                  <Select
                    fullWidth
                    defaultValue=""
                    displayEmpty
                    sx={{
                      borderRadius: 2,
                      fontFamily: FONT,
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.15) },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.35) },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent },
                    }}
                  >
                    <MenuItem value="" disabled>
                      <Typography color="text.disabled" variant="body2" sx={{ fontWeight: 600, fontFamily: FONT, fontSize: '0.82rem' }}>
                        {field.placeholder}
                      </Typography>
                    </MenuItem>
                  </Select>
                </Grid>
              ))}
              <Grid size={{ xs: 12, sm: 4 }}>
                {inputLabel(t('coach.onboarding.frequency'))}
                <Select
                  fullWidth
                  defaultValue="4"
                  sx={{
                    borderRadius: 2,
                    fontFamily: FONT,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.15) },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.35) },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent },
                  }}
                >
                  <MenuItem value="4" sx={{ fontFamily: FONT, fontWeight: 600 }}>
                    4 {t('coach.onboarding.days_per_week')}
                  </MenuItem>
                </Select>
              </Grid>
            </Grid>

            {inputLabel(t('coach.onboarding.goal'))}
            <Grid container spacing={1.5}>
              {goals.map((g) => (
                <Grid size={{ xs: 6, sm: 3 }} key={g.id}>
                  <Box
                    onClick={() => setGoal(g.id)}
                    sx={{
                      p: 2.5,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: goal === g.id ? accent : 'divider',
                      bgcolor: goal === g.id ? getLimeAlpha(isDark, 0.06) : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1,
                      boxShadow: goal === g.id ? `0 0 16px ${getLimeAlpha(isDark, 0.15)}` : 'none',
                      '&:hover': {
                        borderColor: accent,
                        bgcolor: getLimeAlpha(isDark, 0.04),
                      },
                    }}
                  >
                    <Box sx={{ color: goal === g.id ? accent : 'text.disabled' }}>
                      {React.cloneElement(g.icon, { fontSize: 'small' })}
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.62rem', letterSpacing: 1, textAlign: 'center', color: goal === g.id ? accent : 'text.secondary' }}>
                      {g.label.toUpperCase()}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </SectionCard>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Button
              sx={{
                borderRadius: 1.5,
                fontWeight: 800,
                fontFamily: FONT,
                letterSpacing: 1.5,
                fontSize: '0.72rem',
                px: 3,
                border: '1px solid rgba(255,255,255,0.07)',
                color: 'text.disabled',
                '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
              }}
            >
              {t('coach.onboarding.save_draft')}
            </Button>
            <Button
              variant="contained"
              sx={{
                bgcolor: accent,
                color: isDark ? '#0A0A0A' : 'white',
                fontWeight: 900,
                fontFamily: FONT,
                letterSpacing: 1.5,
                fontSize: '0.72rem',
                borderRadius: 1.5,
                px: 4,
                py: 1.2,
                boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.3)}`,
                '&:hover': { bgcolor: accent, boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.45)}` },
              }}
            >
              {t('coach.onboarding.next')}
            </Button>
          </Box>
        </Box>

        {/* ── Right Column ── */}
        <Box>
          {/* BMI Card */}
          <Box
            sx={{
              ...getGlowStripe(isDark),
              p: 3,
              mb: 3,
              borderRadius: 3,
              bgcolor: isDark ? 'rgba(198,241,53,0.03)' : '#0f172a',
              border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
              color: 'white',
              transition: 'border-color 0.3s',
              '&:hover': { borderColor: getLimeAlpha(isDark, 0.35) },
            }}
          >
            <SectionLabel sx={{ color: 'rgba(255,255,255,0.4)' }}>{t('coach.onboarding.bmi')}</SectionLabel>
            <Typography variant="h2" sx={{ fontWeight: 900, fontFamily: FONT, color: accent, my: 1.5, lineHeight: 1 }}>
              --.-
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.6, lineHeight: 1.7, fontSize: '0.82rem' }}>
              {t('coach.onboarding.bmi_description')}
            </Typography>
            <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <InfoOutlined sx={{ fontSize: 16, color: accent }} />
              <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: FONT, letterSpacing: 1, fontSize: '0.62rem', color: 'rgba(255,255,255,0.5)' }}>
                {t('coach.onboarding.consult_medical')}
              </Typography>
            </Box>
          </Box>

          {/* Tip Card */}
          <Box
            sx={{
              ...getGlowStripe(isDark),
              p: 3,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              transition: 'border-color 0.3s',
              '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel sx={{ mb: 0 }}>{t('coach.onboarding.tip')}</SectionLabel>
              <Box sx={{ p: 0.7, bgcolor: accent, borderRadius: 1.5, display: 'flex' }}>
                <Bolt sx={{ color: isDark ? '#0A0A0A' : 'white', fontSize: 14 }} />
              </Box>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.disabled', mb: 3, lineHeight: 1.7, fontSize: '0.82rem' }}>
              {t('coach.onboarding.tip_description')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <LinearProgress
                variant="determinate"
                value={33}
                sx={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.05)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: accent,
                    borderRadius: 2,
                    boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.5)}`,
                  },
                }}
              />
              <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: accent, fontSize: '0.75rem' }}>
                33%
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AddClient;