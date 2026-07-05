import { useEffect, useState, useRef } from 'react';
import {
  Box,
  Grid,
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
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  FitnessCenter as FitnessCenterIcon,
  CardMembership as CardMembershipIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  CameraAlt as CameraAltIcon,
  SportsGymnastics as CoachIcon,
  LinkOff as UnlinkedIcon,
  OpenInNew as OpenInNewIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import toast from 'react-hot-toast';
import API from '../../services/auth.service';
import {
  useProfile,
  useIsLoadingProfile,
  useIsUploadingAvatar,
  useFetchProfile,
  useUpdateProfile,
  useUploadAvatar,
} from '../../store/customer/overview/customerOverviewSelectors';

const AVATAR_UPLOAD_ENABLED = true;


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
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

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
  const [isSubscribing, setIsSubscribing]         = useState(false);
  const [coachModalOpen, setCoachModalOpen]       = useState(false);
  const [coachId, setCoachId]                     = useState('');
  const [isRequestingCoach, setIsRequestingCoach] = useState(false);
  const [packages, setPackages]                   = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [isLoadingPackages, setIsLoadingPackages] = useState(false);

  const [form, setForm] = useState({
    fullName:    '',
    phoneNumber: '',
    fitnessGoal: '',
  });

  const hasCoach      = !!profile?.coachId;
  const isActive      = profile?.subscriptionStatus === 'active';
  const avatarSrc     = avatarPreview || profile?.avatar || null;
  const avatarLetter  = profile?.fullName?.charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    fetchProfile();
    const queryParams = new URLSearchParams(window.location.search);
    if (queryParams.get('checkout') === 'cancelled') {
      toast.error('Subscription checkout was cancelled.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (profile?.coachId) {
      const fetchPackages = async () => {
        setIsLoadingPackages(true);
        try {
          const res = await API.get(`/coach/packages/public/${profile.coachId}`);
          setPackages(res.data?.data || []);
        } catch (err) {
          console.error('Failed to load coach packages:', err);
        } finally {
          setIsLoadingPackages(false);
        }
      };
      fetchPackages();
    } else {
      setPackages([]);
    }
  }, [profile?.coachId]);

  const handleEdit = () => {
    setForm({
      fullName: profile?.fullName || '',
      phoneNumber: profile?.phoneNumber || '',
      fitnessGoal: profile?.fitnessGoal || profile?.fitnessGoals || '',
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setForm({
      fullName: profile?.fullName || '',
      phoneNumber: profile?.phoneNumber || '',
      fitnessGoal: profile?.fitnessGoal || profile?.fitnessGoals || '',
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        fullName:    form.fullName,
        phoneNumber: form.phoneNumber,
        fitnessGoal: form.fitnessGoal,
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
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    try {
      await uploadAvatar(file);
      toast.success('Photo updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to upload photo');
      setAvatarPreview(null);
    }
  };

  const handleRequestCoach = async () => {
    if (!coachId.trim()) {
      toast.error('Please enter a Coach ID');
      return;
    }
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

  const handleSubscribe = async () => {
    if (!hasCoach) {
      toast.error('Please request a coach first before subscribing');
      return;
    }
    if (!selectedPackageId) {
      toast.error('Please select a subscription plan first');
      return;
    }
    setIsSubscribing(true);
    try {
      const res = await API.post('/payments/create-checkout-session', {
        packageId: selectedPackageId,
      });
      const checkoutUrl = res.data.data?.url || res.data.url;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        toast.error('Failed to get checkout URL');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to start checkout');
    } finally {
      setIsSubscribing(false);
    }
  };

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: { xs: '1.6rem', md: '2rem' },
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: 'text.primary',
          }}
        >
          PROFILE
        </Typography>
        <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
          Your personal info and subscription
        </Typography>
      </Box>

      <Grid container spacing={2.5}>

        {/* Avatar + Name */}
        <Grid item xs={12} md={4}>
          {isLoading ? (
            <Skeleton variant="rounded" height={220} sx={skeletonSx} />
          ) : (
            <Box sx={{ ...cardSx, display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <Tooltip
                title={AVATAR_UPLOAD_ENABLED ? 'Change photo' : 'Photo upload coming soon'}
                placement="top"
              >
                <Box
                  onClick={handleAvatarClick}
                  sx={{
                    position: 'relative',
                    mb: 2,
                    cursor: AVATAR_UPLOAD_ENABLED ? 'pointer' : 'default',
                    '&:hover .avatar-overlay': { opacity: AVATAR_UPLOAD_ENABLED ? 1 : 0 },
                  }}
                >
                  <Avatar
                    src={avatarSrc}
                    sx={{
                      width: 80, height: 80,
                      border: '2px solid',
                      borderColor: accent,
                      boxShadow: `0 0 20px ${getLimeAlpha(isDark, 0.3)}`,
                      bgcolor: getLimeAlpha(isDark, 0.12),
                      color: accent,
                      fontWeight: 900,
                      fontSize: '2rem',
                      fontFamily: FONT,
                    }}
                  >
                    {!avatarSrc && avatarLetter}
                  </Avatar>

                  <Box
                    className="avatar-overlay"
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '50%',
                      bgcolor: 'rgba(0,0,0,0.55)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0,
                      transition: 'opacity 0.2s ease',
                    }}
                  >
                    {isUploading
                      ? <CircularProgress size={20} sx={{ color: accent }} />
                      : <CameraAltIcon sx={{ color: accent, fontSize: '1.2rem' }} />
                    }
                  </Box>

                  {!AVATAR_UPLOAD_ENABLED && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 0, right: 0,
                        width: 22, height: 22,
                        borderRadius: '50%',
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CameraAltIcon sx={{ fontSize: '0.75rem', color: 'text.disabled' }} />
                    </Box>
                  )}
                </Box>
              </Tooltip>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              <Typography
                sx={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: '1.3rem',
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: 'text.primary',
                  textAlign: 'center',
                }}
              >
                {profile?.fullName || '—'}
              </Typography>
              <Chip
                label={profile?.role || 'Customer'}
                size="small"
                sx={{
                  mt: 1,
                  bgcolor: getLimeAlpha(isDark, 0.1),
                  color: accent,
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: '0.65rem',
                  letterSpacing: 2,
                  border: '1px solid',
                  borderColor: getLimeAlpha(isDark, 0.2),
                }}
              />
            </Box>
          )}
        </Grid>

        {/* Personal Info */}
        <Grid item xs={12} md={8}>
          {isLoading ? (
            <Skeleton variant="rounded" height={280} sx={skeletonSx} />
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
                      fontFamily: FONT,
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      letterSpacing: 1.5,
                      color: accent,
                      border: '1px solid',
                      borderColor: getLimeAlpha(isDark, 0.2),
                      borderRadius: 1.5,
                      px: 1.5,
                      '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.05) },
                    }}
                  >
                    EDIT
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      startIcon={<CloseIcon />}
                      onClick={handleCancel}
                      size="small"
                      disabled={isSaving}
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        letterSpacing: 1.5,
                        color: 'text.disabled',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1.5,
                        px: 1.5,
                      }}
                    >
                      CANCEL
                    </Button>
                    <Button
                      startIcon={<SaveIcon />}
                      onClick={handleSave}
                      size="small"
                      disabled={isSaving}
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        letterSpacing: 1.5,
                        bgcolor: accent,
                        color: isDark ? '#0A0A0A' : 'white',
                        borderRadius: 1.5,
                        px: 1.5,
                        '&:hover': { bgcolor: accent, opacity: 0.9 },
                        '&.Mui-disabled': { opacity: 0.5 },
                      }}
                    >
                      {isSaving ? 'SAVING...' : 'SAVE'}
                    </Button>
                  </Box>
                )}
              </Box>

              {isEditing ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <TextField
                    label="Full Name"
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    fullWidth size="small" sx={inputSx(isDark)}
                  />
                  <TextField
                    label="Phone Number"
                    value={form.phoneNumber}
                    onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                    fullWidth size="small" sx={inputSx(isDark)}
                  />
                  <TextField
                    label="Fitness Goal"
                    value={form.fitnessGoal}
                    onChange={(e) => setForm((p) => ({ ...p, fitnessGoal: e.target.value }))}
                    fullWidth size="small" multiline rows={2} sx={inputSx(isDark)}
                  />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  {[
                    { icon: <PersonIcon sx={{ fontSize: '1rem' }} />,        label: 'Full Name',    value: profile?.fullName },
                    { icon: <EmailIcon sx={{ fontSize: '1rem' }} />,         label: 'Email',        value: profile?.email },
                    { icon: <PhoneIcon sx={{ fontSize: '1rem' }} />,         label: 'Phone',        value: profile?.phoneNumber },
                    { icon: <FitnessCenterIcon sx={{ fontSize: '1rem' }} />, label: 'Fitness Goal', value: profile?.fitnessGoal || profile?.fitnessGoals },
                  ].map((row) => (
                    <Box
                      key={row.label}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        py: 1.2,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        '&:last-child': { borderBottom: 'none' },
                      }}
                    >
                      <Box
                        sx={{
                          width: 36, height: 36,
                          borderRadius: 1.5,
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: accent,
                          flexShrink: 0,
                        }}
                      >
                        {row.icon}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled' }}>
                          {row.label}
                        </Typography>
                        <Typography sx={{ fontFamily: FONT, fontWeight: 600, fontSize: '0.9rem', color: 'text.primary', mt: 0.2 }}>
                          {row.value || '—'}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </Grid>

        {/* My Coach */}
        <Grid item xs={12} md={6}>
          {isLoading ? (
            <Skeleton variant="rounded" height={120} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>My Coach</SectionLabel>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box
                  sx={{
                    width: 44, height: 44,
                    borderRadius: 2,
                    bgcolor: getLimeAlpha(isDark, 0.08),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: hasCoach ? accent : 'text.disabled',
                    flexShrink: 0,
                  }}
                >
                  {hasCoach
                    ? <CoachIcon sx={{ fontSize: '1.2rem' }} />
                    : <UnlinkedIcon sx={{ fontSize: '1.2rem' }} />
                  }
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONT,
                      fontWeight: 900,
                      fontSize: '1rem',
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      color: 'text.primary',
                    }}
                  >
                    {hasCoach ? 'Coach Assigned' : 'No Coach Assigned'}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled', mt: 0.3, fontFamily: FONT }}>
                    {hasCoach
                      ? `Ref: ...${profile.coachId.slice(-6)}`
                      : 'Request a coach to get a personalized plan'}
                  </Typography>
                </Box>

                {hasCoach ? (
                  <Chip
                    label="LINKED"
                    size="small"
                    sx={{
                      bgcolor: getLimeAlpha(isDark, 0.1),
                      color: accent,
                      fontFamily: FONT,
                      fontWeight: 700,
                      fontSize: '0.65rem',
                      letterSpacing: 2,
                      border: '1px solid',
                      borderColor: getLimeAlpha(isDark, 0.2),
                    }}
                  />
                ) : (
                  <Button
                    startIcon={<CoachIcon />}
                    onClick={() => setCoachModalOpen(true)}
                    size="small"
                    sx={{
                      fontFamily: FONT,
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      letterSpacing: 1.5,
                      bgcolor: accent,
                      color: isDark ? '#0A0A0A' : 'white',
                      borderRadius: 1.5,
                      px: 2,
                      boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`,
                      '&:hover': { bgcolor: accent, opacity: 0.9 },
                    }}
                  >
                    REQUEST COACH
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Grid>

        {/* Subscription */}
        <Grid item xs={12} md={6}>
          {isLoading ? (
            <Skeleton variant="rounded" height={120} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Subscription</SectionLabel>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Box
                    sx={{
                      width: 44, height: 44,
                      borderRadius: 2,
                      bgcolor: getLimeAlpha(isDark, 0.08),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isActive ? accent : 'text.disabled',
                      flexShrink: 0,
                    }}
                  >
                    <CardMembershipIcon sx={{ fontSize: '1.2rem' }} />
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 900,
                        fontSize: '1rem',
                        letterSpacing: 1,
                        textTransform: 'uppercase',
                        color: 'text.primary',
                      }}
                    >
                      {profile?.subscriptionPlan || 'No Active Plan'}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled', mt: 0.3, fontFamily: FONT }}>
                      {isActive
                        ? 'Your plan is active'
                        : 'Subscribe to unlock your personalized plan'}
                    </Typography>
                  </Box>

                  <Chip
                    label={isActive ? 'ACTIVE' : 'INACTIVE'}
                    size="small"
                    sx={{
                      bgcolor: isActive ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.04)',
                      color: isActive ? accent : 'text.disabled',
                      fontFamily: FONT,
                      fontWeight: 700,
                      fontSize: '0.65rem',
                      letterSpacing: 2,
                      border: '1px solid',
                      borderColor: isActive ? getLimeAlpha(isDark, 0.2) : 'divider',
                    }}
                  />
                </Box>

                {!isActive && hasCoach && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <TextField
                      select
                      label="Choose Subscription Plan"
                      value={selectedPackageId}
                      onChange={(e) => setSelectedPackageId(e.target.value)}
                      fullWidth
                      size="small"
                      disabled={isLoadingPackages || isSubscribing}
                      SelectProps={{ native: true }}
                      sx={inputSx(isDark)}
                    >
                      <option value="" style={{ background: isDark ? '#1a1a1a' : '#fff' }}>
                        -- Select a Package --
                      </option>
                      {packages.map((pkg) => (
                        <option key={pkg._id} value={pkg._id} style={{ background: isDark ? '#1a1a1a' : '#fff' }}>
                          {pkg.title} - ${pkg.price} ({pkg.durationDays} Days)
                        </option>
                      ))}
                    </TextField>

                    {packages.length === 0 && !isLoadingPackages && (
                      <Typography sx={{ fontSize: '0.72rem', color: 'error.main', fontFamily: FONT }}>
                        Your coach has not published any packages yet.
                      </Typography>
                    )}

                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={isSubscribing ? <CircularProgress size={14} sx={{ color: 'inherit' }} /> : <OpenInNewIcon sx={{ fontSize: '0.9rem !important' }} />}
                      onClick={handleSubscribe}
                      disabled={isSubscribing || !selectedPackageId}
                      size="small"
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        letterSpacing: 1.5,
                        bgcolor: accent,
                        color: isDark ? '#0A0A0A' : 'white',
                        borderRadius: 1.5,
                        py: 1,
                        boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`,
                        '&:hover': { bgcolor: accent, opacity: 0.9 },
                        '&.Mui-disabled': { opacity: 0.5 },
                      }}
                    >
                      {isSubscribing ? 'LOADING...' : 'SUBSCRIBE NOW'}
                    </Button>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </Grid>

      </Grid>

      {/* Request Coach Modal */}
      <Dialog
        open={coachModalOpen}
        onClose={() => setCoachModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            ...getGlowStripe(isDark),
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: getLimeAlpha(isDark, 0.15),
            borderRadius: 3,
          },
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
            fullWidth
            size="small"
            placeholder="e.g. 69fcb4d9eda433df451df3fe"
            sx={inputSx(isDark)}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setCoachModalOpen(false)}
            disabled={isRequestingCoach}
            sx={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: '0.75rem',
              letterSpacing: 1.5,
              color: 'text.disabled',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1.5,
              px: 2,
            }}
          >
            CANCEL
          </Button>
          <Button
            onClick={handleRequestCoach}
            disabled={isRequestingCoach}
            sx={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: '0.75rem',
              letterSpacing: 1.5,
              bgcolor: accent,
              color: isDark ? '#0A0A0A' : 'white',
              borderRadius: 1.5,
              px: 2,
              boxShadow: `0 4px 14px ${getLimeAlpha(isDark, 0.25)}`,
              '&:hover': { bgcolor: accent, opacity: 0.9 },
              '&.Mui-disabled': { opacity: 0.5 },
            }}
          >
            {isRequestingCoach ? 'SENDING...' : 'SEND REQUEST'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerProfile;