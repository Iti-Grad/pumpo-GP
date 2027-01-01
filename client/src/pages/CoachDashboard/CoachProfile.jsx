import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, Skeleton, Typography, useTheme } from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';

import useCoachProfileStore from '../../store/coach/profile/coachProfileStore';
import ProfileAvatarSection from '../../components/coach-dashboard/profile/ProfileAvatarSection';
import ProfileBasicInfo     from '../../components/coach-dashboard/profile/ProfileBasicInfo';
import ProfileExpertise     from '../../components/coach-dashboard/profile/ProfileExpertise';
import ProfileSocialLinks   from '../../components/coach-dashboard/profile/ProfileSocialLinks';

const EMPTY = {
  fullName: '', bio: '', fitnessGoal: '', gender: '', age: '', phoneNumber: '', whatsappNumber: '',
  experience: '', certifications: [], specializations: [], socialLinks: {},
};

export default function CoachProfile() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const { profile, isLoading, isSaving, fetchProfile, updateProfile, uploadAvatar } = useCoachProfileStore();

  const [form, setForm] = useState(EMPTY);

  useEffect(() => { fetchProfile(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!profile) return;
    setForm({
      fullName:        profile.fullName        || '',
      bio:             profile.bio             || '',
      fitnessGoal:     profile.fitnessGoal     || '',
      gender:          profile.gender          || '',
      age:             profile.age             || '',
      phoneNumber:     profile.phoneNumber     || '',
      whatsappNumber:  profile.whatsappNumber  ? `+${profile.whatsappNumber}` : '',
      experience:      profile.experience      || '',
      certifications:  profile.certifications  || [],
      specializations: profile.specializations || [],
      socialLinks:     profile.socialLinks     || {},
    });
  }, [profile]);

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!form.fullName.trim()) { toast.error('Full name is required'); return; }
    try {
      await updateProfile(form);
      toast.success(t('coach.profile.saved'));
    } catch (err) {
      const badNumber = err?.response?.data?.errors?.some?.((x) => x.code === 'INVALID_WHATSAPP_NUMBER');
      toast.error(badNumber ? t('coach.profile.whatsapp_invalid') : err?.response?.data?.message || 'Failed to save profile');
    }
  };

  const handleAvatarUpload = async (file) => {
    try {
      await uploadAvatar(file);
      toast.success('Photo updated');
    } catch {
      toast.error('Failed to upload photo');
    }
  };

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexDirection: isRTL ? 'row-reverse' : 'row', mb: 4 }}>
        <Box sx={{ textAlign: isRTL ? 'right' : 'left' }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
            {t('coach.dashboard')}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.profile.title')}
          </Typography>
          <Typography sx={{ color: 'text.disabled', fontSize: '0.78rem', mt: 0.5 }}>
            {t('coach.profile.subtitle')}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={isSaving ? <CircularProgress size={14} sx={{ color: 'inherit' }} /> : <SaveIcon sx={{ fontSize: 16 }} />}
          onClick={handleSave}
          disabled={isSaving}
          sx={{
            fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5,
            textTransform: 'uppercase', borderRadius: 2, px: 3, py: 1.2,
            bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
            boxShadow: `0 0 16px ${accent}40`,
            '&:hover': { bgcolor: accent, opacity: 0.9 },
            '&:disabled': { bgcolor: 'action.disabled' },
          }}
        >
          {isSaving ? '...' : t('coach.profile.save')}
        </Button>
      </Box>

      {isLoading
        ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, gap: 3 }}>
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={200} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />)}
          </Box>
        )
        : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, gap: 3, alignItems: 'start' }}>

            {/* Left column — avatar + preview */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Avatar */}
              <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', overflow: 'hidden' }}>
                <ProfileAvatarSection
                  profile={profile}
                  accent={accent}
                  isDark={isDark}
                  isSaving={isSaving}
                  onUpload={handleAvatarUpload}
                  t={t}
                />
              </Box>

              {/* Public preview card */}
              <Box
                sx={{
                  border: '1px solid', borderColor: `${accent}30`, borderRadius: 3, p: 2.5,
                  bgcolor: isDark ? `${accent}05` : `${accent}03`,
                }}
              >
                <Typography sx={{ fontWeight: 900, fontSize: '0.6rem', color: accent, letterSpacing: 2.5, textTransform: 'uppercase', mb: 1.5 }}>
                  {t('coach.profile.preview_label')}
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', lineHeight: 1 }}>
                  {form.fullName || '—'}
                </Typography>
                {form.fitnessGoal && (
                  <Typography sx={{ fontSize: '0.68rem', color: accent, fontWeight: 700, mt: 0.5 }}>
                    {form.fitnessGoal}
                  </Typography>
                )}
                {form.bio && (
                  <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 1, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {form.bio}
                  </Typography>
                )}
                {form.specializations?.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                    {form.specializations.slice(0, 3).map((s) => (
                      <Box key={s} sx={{ px: 1, py: 0.3, bgcolor: `${accent}12`, borderRadius: 1, fontSize: '0.58rem', fontWeight: 700, color: accent }}>
                        {s}
                      </Box>
                    ))}
                  </Box>
                )}
                <Typography sx={{ fontSize: '0.58rem', color: 'text.disabled', mt: 1.5 }}>
                  {t('coach.profile.preview_hint')}
                </Typography>
              </Box>
            </Box>

            {/* Right column — form sections */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <ProfileBasicInfo   data={form} onChange={handleChange} accent={accent} isDark={isDark} isRTL={isRTL} t={t} />
              <ProfileExpertise   data={form} onChange={handleChange} accent={accent} isDark={isDark} isRTL={isRTL} t={t} />
              <ProfileSocialLinks data={form.socialLinks} onChange={(val) => handleChange('socialLinks', val)} accent={accent} isDark={isDark} t={t} />
            </Box>
          </Box>
        )
      }
    </Box>
  );
}
