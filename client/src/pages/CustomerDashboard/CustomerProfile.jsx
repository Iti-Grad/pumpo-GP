import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Skeleton,
  Avatar,
  Chip,
  TextField,
  Button,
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
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import toast from 'react-hot-toast';
import {
  useProfile,
  useIsLoadingProfile,
  useFetchProfile,
  useUpdateProfile,
} from '../../store/customer/overview/customerOverviewSelectors';

const SectionLabel = ({ children }) => (
  <Typography
    sx={{
      fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
      fontWeight: 800,
      fontSize: '0.65rem',
      letterSpacing: 2.5,
      textTransform: 'uppercase',
      color: 'text.disabled',
      mb: 2,
    }}
  >
    {children}
  </Typography>
);

const inputSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
    fontSize: '0.9rem',
    '& fieldset': { borderColor: 'divider' },
    '&:hover fieldset': { borderColor: getLimeAlpha(isDark, 0.3) },
    '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
  },
  '& .MuiInputLabel-root': {
    fontFamily: '"Barlow Condensed", sans-serif',
    fontSize: '0.8rem',
    letterSpacing: 1,
    '&.Mui-focused': { color: getAccentColor(isDark) },
  },
});

const CustomerProfile = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const profile = useProfile();
  const isLoading = useIsLoadingProfile();
  const fetchProfile = useFetchProfile();
  const updateProfile = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({ fullName: '', phoneNumber: '', fitnessGoal: '' });

  useEffect(() => {
    fetchProfile();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleEdit = () => {
  setForm({
    fullName: profile?.fullName || '',
    phoneNumber: profile?.phoneNumber || '',
    fitnessGoal: profile?.fitnessGoal || '',
  });
  setIsEditing(true);
};

  const handleCancel = () => {
    setIsEditing(false);
    setForm({
      fullName: profile?.fullName || '',
      phoneNumber: profile?.phoneNumber || '',
      fitnessGoal: profile?.fitnessGoal || '',
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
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
      {/* ─── Header ─── */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
            fontWeight: 900,
            fontSize: { xs: '1.6rem', md: '2rem' },
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: 'text.primary',
          }}
        >
          PROFILE
        </Typography>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
            fontSize: '0.85rem',
            color: 'text.secondary',
            mt: 0.5,
          }}
        >
          Your personal info and subscription
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* ─── Avatar + Name ─── */}
        <Grid item xs={12} md={4}>
          {isLoading ? (
            <Skeleton variant="rounded" height={220} sx={skeletonSx} />
          ) : (
            <Box sx={{ ...cardSx, display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  border: '2px solid',
                  borderColor: getAccentColor(isDark),
                  boxShadow: `0 0 20px ${getLimeAlpha(isDark, 0.3)}`,
                  bgcolor: getLimeAlpha(isDark, 0.12),
                  color: getAccentColor(isDark),
                  fontWeight: 900,
                  fontSize: '2rem',
                  fontFamily: '"Barlow Condensed", sans-serif',
                  mb: 2,
                }}
              >
                {profile?.fullName?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
              <Typography
                sx={{
                  fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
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
                  color: getAccentColor(isDark),
                  fontFamily: '"Barlow Condensed", sans-serif',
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

        {/* ─── Personal Info ─── */}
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
                      fontFamily: '"Barlow Condensed", sans-serif',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      letterSpacing: 1.5,
                      color: getAccentColor(isDark),
                      border: '1px solid',
                      borderColor: getLimeAlpha(isDark, 0.2),
                      borderRadius: 1.5,
                      px: 1.5,
                      '&:hover': { borderColor: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.05) },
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
                        fontFamily: '"Barlow Condensed", sans-serif',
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
                        fontFamily: '"Barlow Condensed", sans-serif',
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        letterSpacing: 1.5,
                        bgcolor: getAccentColor(isDark),
                        color: isDark ? '#0A0A0A' : 'white',
                        borderRadius: 1.5,
                        px: 1.5,
                        '&:hover': { bgcolor: getAccentColor(isDark), opacity: 0.9 },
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
                    fullWidth
                    size="small"
                    sx={inputSx(isDark)}
                  />
                  <TextField
                    label="Phone"
                    value={form.phoneNumber}
                    onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                    fullWidth
                    size="small"
                    sx={inputSx(isDark)}
                  />
                  <TextField
                    label="Fitness Goal"
                    value={form.fitnessGoal}
                    onChange={(e) => setForm((p) => ({ ...p, fitnessGoal: e.target.value }))}
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                    sx={inputSx(isDark)}
                  />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {[
                    { icon: <PersonIcon sx={{ fontSize: '1rem' }} />, label: 'Full Name', value: profile?.fullName },
                    { icon: <EmailIcon sx={{ fontSize: '1rem' }} />, label: 'Email', value: profile?.email },
                    { icon: <PhoneIcon sx={{ fontSize: '1rem' }} />, label: 'Phone', value: profile?.phoneNumber },
                    { icon: <FitnessCenterIcon sx={{ fontSize: '1rem' }} />, label: 'Fitness Goal', value: profile?.fitnessGoal },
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
                          width: 36,
                          height: 36,
                          borderRadius: 1.5,
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: getAccentColor(isDark),
                          flexShrink: 0,
                        }}
                      >
                        {row.icon}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography
                          sx={{
                            fontFamily: '"Barlow Condensed", sans-serif',
                            fontWeight: 700,
                            fontSize: '0.6rem',
                            letterSpacing: 2,
                            textTransform: 'uppercase',
                            color: 'text.disabled',
                          }}
                        >
                          {row.label}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            color: 'text.primary',
                            mt: 0.2,
                          }}
                        >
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

        {/* ─── Subscription ─── */}
        <Grid item xs={12}>
          {isLoading ? (
            <Skeleton variant="rounded" height={100} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Subscription</SectionLabel>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: getLimeAlpha(isDark, 0.08),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: getAccentColor(isDark),
                    flexShrink: 0,
                  }}
                >
                  <CardMembershipIcon sx={{ fontSize: '1.2rem' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                      fontWeight: 900,
                      fontSize: '1.1rem',
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      color: 'text.primary',
                    }}
                  >
                    {profile?.subscriptionPlan || 'No Active Plan'}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled', mt: 0.3 }}>
                    {profile?.subscriptionStatus || 'Contact your coach to activate a plan'}
                  </Typography>
                </Box>
                <Chip
                  label={profile?.subscriptionStatus === 'active' ? 'ACTIVE' : 'INACTIVE'}
                  size="small"
                  sx={{
                    bgcolor: profile?.subscriptionStatus === 'active'
                      ? getLimeAlpha(isDark, 0.1)
                      : 'rgba(255,255,255,0.04)',
                    color: profile?.subscriptionStatus === 'active'
                      ? getAccentColor(isDark)
                      : 'text.disabled',
                    fontFamily: '"Barlow Condensed", sans-serif',
                    fontWeight: 700,
                    fontSize: '0.65rem',
                    letterSpacing: 2,
                    border: '1px solid',
                    borderColor: profile?.subscriptionStatus === 'active'
                      ? getLimeAlpha(isDark, 0.2)
                      : 'divider',
                  }}
                />
              </Box>
            </Box>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerProfile;