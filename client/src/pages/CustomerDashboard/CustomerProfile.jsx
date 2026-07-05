import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Skeleton,
  Avatar,
  Chip,
  TextField,
  Button,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  InputAdornment,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  FitnessCenter as FitnessCenterIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  CameraAlt as CameraAltIcon,
  SportsGymnastics as CoachIcon,
  LinkOff as UnlinkedIcon,
  OpenInNew as OpenInNewIcon,
  CalendarToday as AgeIcon,
  Height as HeightIcon,
  MonitorWeight as WeightIcon,
  Wc as GenderIcon,
  LocalHospital as MedicalIcon,
  Notes as BioIcon,
  PersonRemove as UnlinkIcon,
  WorkspacePremium as PlanIcon,
  CardMembership as NoPlanIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import toast from 'react-hot-toast';
import API from '../../services/auth.service';
import { useConfirm } from '../../context/ConfirmDialogContext';
import {
  useProfile,
  useIsLoadingProfile,
  useIsUploadingAvatar,
  useFetchProfile,
  useUpdateProfile,
  useUploadAvatar,
} from '../../store/customer/overview/customerOverviewSelectors';

const AVATAR_UPLOAD_ENABLED = true;
const GENDERS = ['Male', 'Female'];

const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: FONT,
    fontSize: '0.9rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: FONT,
    fontSize: '0.8rem',
    letterSpacing: 1,
    '&.Mui-focused': { color: getAccentColor(isDark) },
  },
});

const CustomerProfile = () => {
  const { mode } = useThemeMode();
  const { t } = useLanguage();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);
  const navigate = useNavigate();
  const confirm  = useConfirm();

  const profile       = useProfile();
  const isLoading     = useIsLoadingProfile();
  const isUploading   = useIsUploadingAvatar();
  const fetchProfile  = useFetchProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatar  = useUploadAvatar();

  const fileInputRef = useRef(null);

  const [avatarPreview, setAvatarPreview]         = useState(null);
  const [isEditing, setIsEditing]                 = useState(false);
  const [isSaving, setIsSaving]                   = useState(false);
  const [coachModalOpen, setCoachModalOpen]       = useState(false);
  const [coachId, setCoachId]                     = useState('');
  const [isRequestingCoach, setIsRequestingCoach] = useState(false);
  const [coachDetails, setCoachDetails]           = useState(null);
  const [isLoadingCoach, setIsLoadingCoach]       = useState(false);
  const [isUnlinking, setIsUnlinking]             = useState(false);

  const emptyForm = () => ({
    fullName:          profile?.fullName || '',
    phoneNumber:       profile?.phoneNumber || '',
    fitnessGoal:       profile?.fitnessGoal || '',
    age:               profile?.age != null ? String(profile.age) : '',
    weight:            profile?.weight != null ? String(profile.weight) : '',
    height:            profile?.height != null ? String(profile.height) : '',
    gender:            profile?.gender || '',
    medicalConditions: profile?.medicalConditions || '',
    bio:               profile?.bio || '',
  });

  const [form, setForm] = useState({
    fullName: '', phoneNumber: '', fitnessGoal: '',
    age: '', weight: '', height: '', gender: '', medicalConditions: '', bio: '',
  });

  const hasCoach   = !!profile?.coachId;
  const avatarSrc  = avatarPreview || profile?.avatar || null;
  const avatarLetter = profile?.fullName?.charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    fetchProfile();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch coach details whenever coachId changes
  useEffect(() => {
    if (!profile?.coachId) { setCoachDetails(null); return; }
    setIsLoadingCoach(true);
    API.get(`/users/coaches/${profile.coachId}`)
      .then((res) => setCoachDetails(res.data.data))
      .catch(() => setCoachDetails(null))
      .finally(() => setIsLoadingCoach(false));
  }, [profile?.coachId]);

  const handleEdit = () => { setForm(emptyForm()); setIsEditing(true); };

  const handleCancel = () => { setIsEditing(false); setForm(emptyForm()); };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        fullName: form.fullName, phoneNumber: form.phoneNumber,
        fitnessGoal: form.fitnessGoal, age: form.age, weight: form.weight,
        height: form.height, gender: form.gender,
        medicalConditions: form.medicalConditions, bio: form.bio,
      });
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarClick = () => {
    if (!AVATAR_UPLOAD_ENABLED) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    try {
      await uploadAvatar(file);
      toast.success('Photo updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to upload photo');
      setAvatarPreview(null);
    }
  };

  const handleRequestCoach = async () => {
    if (!coachId.trim()) { toast.error('Please enter a Coach ID'); return; }
    setIsRequestingCoach(true);
    try {
      await API.post('/users/request-coach', { coachId: coachId.trim() });
      toast.success('Coach request sent successfully!');
      setCoachModalOpen(false);
      setCoachId('');
      fetchProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send coach request');
    } finally {
      setIsRequestingCoach(false);
    }
  };

  const handleUnlinkCoach = async () => {
    const ok = await confirm({
      title:       'Unlink Coach',
      message:     'Are you sure you want to unlink your coach? You will lose access to your personalized plan.',
      type:        'danger',
      confirmText: 'Unlink',
    });
    if (!ok) return;
    setIsUnlinking(true);
    try {
      await API.delete('/users/unlink-coach');
      toast.success('Coach unlinked successfully');
      setCoachDetails(null);
      fetchProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to unlink coach');
    } finally {
      setIsUnlinking(false);
    }
  };

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    display: 'flex',
    flexDirection: 'column',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  const infoRows = [
    { icon: <PersonIcon sx={{ fontSize: '1rem' }} />,        label: 'Full Name',          value: profile?.fullName },
    { icon: <EmailIcon sx={{ fontSize: '1rem' }} />,         label: 'Email',              value: profile?.email },
    { icon: <PhoneIcon sx={{ fontSize: '1rem' }} />,         label: 'Phone',              value: profile?.phoneNumber },
    { icon: <AgeIcon sx={{ fontSize: '1rem' }} />,           label: 'Age',                value: profile?.age != null ? `${profile.age} yrs` : null },
    { icon: <HeightIcon sx={{ fontSize: '1rem' }} />,        label: 'Height',             value: profile?.height != null ? `${profile.height} cm` : null },
    { icon: <WeightIcon sx={{ fontSize: '1rem' }} />,        label: 'Weight',             value: profile?.weight != null ? `${profile.weight} kg` : null },
    { icon: <GenderIcon sx={{ fontSize: '1rem' }} />,        label: 'Gender',             value: profile?.gender },
    { icon: <FitnessCenterIcon sx={{ fontSize: '1rem' }} />, label: 'Fitness Goal',       value: profile?.fitnessGoal },
    { icon: <MedicalIcon sx={{ fontSize: '1rem' }} />,       label: 'Medical Conditions', value: profile?.medicalConditions },
  ].filter((r) => r.value);

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })),
  });

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            PROFILE
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Your personal info and coach
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
          <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, gap: 3, alignItems: 'start' }}>

        {/* ── Left column: Avatar + Name ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {isLoading ? (
          <Skeleton variant="rounded" height={220} sx={skeletonSx} />
        ) : (
          <Box sx={{ ...cardSx, alignItems: 'center', py: 4 }}>
            <Tooltip title={AVATAR_UPLOAD_ENABLED ? 'Change photo' : 'Photo upload coming soon'} placement="top">
              <Box
                onClick={handleAvatarClick}
                sx={{
                  position: 'relative', mb: 2,
                  cursor: AVATAR_UPLOAD_ENABLED ? 'pointer' : 'default',
                  '&:hover .avatar-overlay': { opacity: AVATAR_UPLOAD_ENABLED ? 1 : 0 },
                }}
              >
                <Avatar
                  src={avatarSrc}
                  sx={{
                    width: 80, height: 80,
                    border: '2px solid', borderColor: accent,
                    boxShadow: `0 0 20px ${getLimeAlpha(isDark, 0.3)}`,
                    bgcolor: getLimeAlpha(isDark, 0.12),
                    color: accent, fontWeight: 900, fontSize: '2rem', fontFamily: FONT,
                  }}
                >
                  {!avatarSrc && avatarLetter}
                </Avatar>
                <Box
                  className="avatar-overlay"
                  sx={{
                    position: 'absolute', inset: 0, borderRadius: '50%',
                    bgcolor: 'rgba(0,0,0,0.55)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    opacity: 0, transition: 'opacity 0.2s ease',
                  }}
                >
                  {isUploading
                    ? <CircularProgress size={20} sx={{ color: accent }} />
                    : <CameraAltIcon sx={{ color: accent, fontSize: '1.2rem' }} />}
                </Box>
              </Box>
            </Tooltip>

            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />

            <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.3rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.primary', textAlign: 'center' }}>
              {profile?.fullName || '—'}
            </Typography>
            <Chip
              label={profile?.role || 'Customer'}
              size="small"
              sx={{ mt: 1, bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }}
            />
          </Box>
        )}
        </Box>

        {/* ── Right column: form sections ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* ── Personal Info ── */}
        {isLoading ? (
          <Skeleton variant="rounded" height={360} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel>Personal Info</SectionLabel>
              {!isEditing ? (
                <Button
                  startIcon={<EditIcon />}
                  onClick={handleEdit}
                  size="small"
                  sx={{
                    fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 1.5,
                    color: accent, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2),
                    borderRadius: 1.5, px: 1.5,
                    '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.05) },
                  }}
                >
                  EDIT
                </Button>
              ) : (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    startIcon={<CloseIcon />} onClick={handleCancel} size="small" disabled={isSaving}
                    sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 1.5 }}
                  >
                    CANCEL
                  </Button>
                  <Button
                    startIcon={isSaving ? <CircularProgress size={12} sx={{ color: isDark ? '#0A0A0A' : 'white' }} /> : <SaveIcon />}
                    onClick={handleSave} size="small" disabled={isSaving}
                    sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 1.5, '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}
                  >
                    {isSaving ? 'SAVING...' : 'SAVE'}
                  </Button>
                </Box>
              )}
            </Box>

            {isEditing ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label="Full Name"    {...field('fullName')}    fullWidth size="small" sx={inputSx(isDark)} />
                <TextField label="Phone Number" {...field('phoneNumber')} fullWidth size="small" sx={inputSx(isDark)} />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Age" type="number" {...field('age')} fullWidth size="small" sx={inputSx(isDark)}
                    slotProps={{ input: { endAdornment: <InputAdornment position="end"><Typography sx={{ fontFamily: FONT, fontSize: '0.75rem', color: 'text.disabled' }}>yrs</Typography></InputAdornment> } }}
                  />
                  <FormControl fullWidth size="small" sx={inputSx(isDark)}>
                    <InputLabel>Gender</InputLabel>
                    <Select value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} label="Gender">
                      <MenuItem value=""><em>Not specified</em></MenuItem>
                      {GENDERS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Height" type="number" {...field('height')} fullWidth size="small" sx={inputSx(isDark)}
                    slotProps={{ input: { endAdornment: <InputAdornment position="end"><Typography sx={{ fontFamily: FONT, fontSize: '0.75rem', color: 'text.disabled' }}>cm</Typography></InputAdornment> } }}
                  />
                  <TextField label="Weight" type="number" {...field('weight')} fullWidth size="small" sx={inputSx(isDark)}
                    slotProps={{ input: { endAdornment: <InputAdornment position="end"><Typography sx={{ fontFamily: FONT, fontSize: '0.75rem', color: 'text.disabled' }}>kg</Typography></InputAdornment> } }}
                  />
                </Box>
                <TextField label="Fitness Goal"       {...field('fitnessGoal')}       fullWidth size="small" sx={inputSx(isDark)} />
                <TextField label="Medical Conditions" {...field('medicalConditions')} fullWidth size="small" multiline rows={2} sx={inputSx(isDark)} />
                <TextField label="Bio / About Me"     {...field('bio')}               fullWidth size="small" multiline rows={3} sx={inputSx(isDark)} />
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                {infoRows.map((row) => (
                  <Box
                    key={row.label}
                    sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}
                  >
                    <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent, flexShrink: 0 }}>
                      {row.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled' }}>
                        {row.label}
                      </Typography>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: '0.9rem', color: 'text.primary', mt: 0.2 }}>
                        {row.value}
                      </Typography>
                    </Box>
                  </Box>
                ))}

                {profile?.bio && (
                  <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 2 }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: getLimeAlpha(isDark, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent, flexShrink: 0 }}>
                      <BioIcon sx={{ fontSize: '1rem' }} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled', mb: 0.5 }}>Bio</Typography>
                      <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', lineHeight: 1.7 }}>{profile.bio}</Typography>
                    </Box>
                  </Box>
                )}

                {infoRows.length === 0 && !profile?.bio && (
                  <Typography sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.disabled', py: 2, textAlign: 'center' }}>
                    No info yet — click EDIT to fill in your profile
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        )}

        {/* ── Subscription ── */}
        {isLoading ? (
          <Skeleton variant="rounded" height={120} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel>{t('customer.profile.subscription')}</SectionLabel>
              {profile?.subscriptionStatus === 'active' ? (
                <Chip
                  label={t('customer.profile.active')}
                  size="small"
                  sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 2, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }}
                />
              ) : profile?.subscriptionPlan && (
                <Chip
                  label={t('customer.profile.inactive')}
                  size="small"
                  sx={{ bgcolor: 'action.disabledBackground', color: 'text.disabled', fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 2, border: '1px solid', borderColor: 'divider' }}
                />
              )}
            </Box>

            {profile?.subscriptionStatus === 'active' ? (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent, flexShrink: 0 }}>
                    <PlanIcon sx={{ fontSize: '1.4rem' }} />
                  </Box>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                    {profile.subscriptionPlan}
                  </Typography>
                </Box>
                <Button
                  startIcon={<OpenInNewIcon sx={{ fontSize: '0.85rem !important' }} />}
                  onClick={() => navigate('/dashboard/payments')}
                  size="small"
                  sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.68rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 1.5, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
                >
                  {t('sidebar.payments')}
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.06), display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.disabled', flexShrink: 0 }}>
                  <NoPlanIcon sx={{ fontSize: '1.4rem' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                    {profile?.subscriptionPlan || t('customer.profile.no_plan')}
                  </Typography>
                  <Typography sx={{ fontFamily: FONT, fontSize: '0.78rem', color: 'text.disabled', mt: 0.3 }}>
                    {t('customer.profile.contact_coach')}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        )}

        {/* ── My Coach ── */}
        {isLoading ? (
          <Skeleton variant="rounded" height={160} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel>My Coach</SectionLabel>
              {hasCoach && (
                <Chip
                  label="LINKED"
                  size="small"
                  sx={{ bgcolor: getLimeAlpha(isDark, 0.1), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 2, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2) }}
                />
              )}
            </Box>

            {!hasCoach ? (
              /* ── No coach ── */
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.06), display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.disabled', flexShrink: 0 }}>
                  <UnlinkedIcon sx={{ fontSize: '1.4rem' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary' }}>
                    No Coach Assigned
                  </Typography>
                  <Typography sx={{ fontFamily: FONT, fontSize: '0.78rem', color: 'text.disabled', mt: 0.3 }}>
                    Request a coach to get a personalized training plan
                  </Typography>
                </Box>
                <Button
                  startIcon={<CoachIcon />}
                  onClick={() => setCoachModalOpen(true)}
                  sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.72rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2.5, py: 0.9, boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
                >
                  REQUEST COACH
                </Button>
              </Box>
            ) : isLoadingCoach ? (
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Skeleton variant="circular" width={56} height={56} sx={skeletonSx} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="40%" height={20} sx={skeletonSx} />
                  <Skeleton variant="text" width="60%" height={16} sx={{ ...skeletonSx, mt: 0.5 }} />
                </Box>
              </Box>
            ) : (
              /* ── Coach details ── */
              <Box>
                {/* Top row: avatar + info + actions */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
                  <Avatar
                    src={coachDetails?.avatar || undefined}
                    sx={{ width: 56, height: 56, bgcolor: getLimeAlpha(isDark, 0.12), color: accent, fontWeight: 900, fontSize: '1.4rem', fontFamily: FONT, border: '2px solid', borderColor: getLimeAlpha(isDark, 0.3), flexShrink: 0 }}
                  >
                    {!coachDetails?.avatar && (coachDetails?.fullName?.charAt(0).toUpperCase() || 'C')}
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', letterSpacing: 0.5, color: 'text.primary', textTransform: 'uppercase' }}>
                      {coachDetails?.fullName || '—'}
                    </Typography>
                    {coachDetails?.fitnessGoal && (
                      <Typography sx={{ fontFamily: FONT, fontSize: '0.78rem', color: 'text.secondary', mt: 0.2, lineHeight: 1.4 }}>
                        {coachDetails.fitnessGoal}
                      </Typography>
                    )}
                    {coachDetails?.experience != null && (
                      <Typography sx={{ fontFamily: FONT, fontSize: '0.72rem', color: 'text.disabled', mt: 0.3, letterSpacing: 0.5 }}>
                        {coachDetails.experience}+ yrs experience
                      </Typography>
                    )}
                  </Box>

                  {/* Action buttons */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0 }}>
                    <Button
                      startIcon={<OpenInNewIcon sx={{ fontSize: '0.85rem !important' }} />}
                      onClick={() => navigate(`/coaches/${profile.coachId}`)}
                      size="small"
                      sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.68rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 1.5, '&:hover': { bgcolor: accent, opacity: 0.9 } }}
                    >
                      VIEW PROFILE
                    </Button>
                    <Button
                      startIcon={isUnlinking ? <CircularProgress size={12} sx={{ color: 'error.main' }} /> : <UnlinkIcon sx={{ fontSize: '0.9rem !important' }} />}
                      onClick={handleUnlinkCoach}
                      disabled={isUnlinking}
                      size="small"
                      sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.68rem', letterSpacing: 1.5, color: 'error.main', border: '1px solid', borderColor: 'error.main', borderRadius: 1.5, px: 1.5, '&:hover': { bgcolor: 'error.main', color: 'white' }, '&.Mui-disabled': { opacity: 0.5 } }}
                    >
                      {isUnlinking ? 'UNLINKING...' : 'UNLINK'}
                    </Button>
                  </Box>
                </Box>

                {/* Bio */}
                {coachDetails?.bio && (
                  <Typography sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.secondary', mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider', lineHeight: 1.7 }}>
                    {coachDetails.bio}
                  </Typography>
                )}

                {/* Specializations */}
                {coachDetails?.specializations?.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 1.5 }}>
                    {coachDetails.specializations.map((s) => (
                      <Chip key={s} label={s} size="small" sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.18) }} />
                    ))}
                  </Box>
                )}
              </Box>
            )}
          </Box>
        )}

        </Box>
      </Box>

      {/* ── Request Coach Modal ── */}
      <Dialog
        open={coachModalOpen}
        onClose={() => setCoachModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { ...getGlowStripe(isDark), bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.15), borderRadius: 3 },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.1rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.primary' }}>
            Request a Coach
          </Typography>
          <IconButton onClick={() => setCoachModalOpen(false)} size="small" sx={{ color: 'text.disabled' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.82rem', color: 'text.secondary', mb: 2.5, lineHeight: 1.6 }}>
            Enter the Coach ID provided by your coach to link your account and start receiving personalized plans.
          </Typography>
          <TextField
            label="Coach ID"
            value={coachId}
            onChange={(e) => setCoachId(e.target.value)}
            fullWidth size="small"
            placeholder="e.g. 69fcb4d9eda433df451df3fe"
            sx={inputSx(isDark)}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setCoachModalOpen(false)} disabled={isRequestingCoach}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 2 }}
          >
            CANCEL
          </Button>
          <Button
            onClick={handleRequestCoach} disabled={isRequestingCoach}
            sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, bgcolor: accent, color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5, px: 2, boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`, '&:hover': { bgcolor: accent, opacity: 0.9 }, '&.Mui-disabled': { opacity: 0.5 } }}
          >
            {isRequestingCoach ? 'SENDING...' : 'SEND REQUEST'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerProfile;
