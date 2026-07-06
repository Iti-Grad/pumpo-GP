import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import LandingNavbar from '../../components/landing/LandingNavbar';
import LandingFooter from '../../components/landing/LandingFooter';
import {
  Box, Typography, Container, Avatar, Chip, Button,
  CircularProgress, useTheme, Dialog, DialogContent, IconButton,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CloseIcon from '@mui/icons-material/Close';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import Instagram from '@mui/icons-material/Instagram';
import Twitter from '@mui/icons-material/Twitter';
import YouTube from '@mui/icons-material/YouTube';
import Language from '@mui/icons-material/Language';
import toast from 'react-hot-toast';
import { fetchCoachByIdService, createCheckoutSessionService } from '../../services/coaches.service';
import useAuthStore from '../../store/auth/authStore';
import API from '../../services/api';

function getPlaceholderAvatar(coachId) {
  const hex = (coachId || '').slice(-2);
  const n = (parseInt(hex, 16) % 70) + 1;
  const gender = parseInt((coachId || '0').slice(-1), 16) % 2 === 0 ? 'men' : 'women';
  return `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;
}

export default function CoachDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const { isAuthenticated, user } = useAuthStore();
  const isClient = user?.role === 'Customer';

  const [coach, setCoach] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [authModal, setAuthModal] = useState(false);
  const [roleModal, setRoleModal] = useState(false);
  const [packages, setPackages] = useState([]);
  const [packageModalOpen, setPackageModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [coachRes, packagesRes] = await Promise.all([
          fetchCoachByIdService(id),
          API.get(`/coach/packages/public/${id}`).catch(err => {
            console.error('Failed to load coach packages:', err);
            return { data: { data: [] } };
          })
        ]);
        if (!cancelled) {
          setCoach(coachRes.data?.data ?? null);
          setPackages(packagesRes.data?.data || []);
        }
      } catch {
        if (!cancelled) setError('Coach not found.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  const handleSubscribe = async (packageId) => {
    if (!isAuthenticated) { setAuthModal(true); return; }
    if (!isClient) { setRoleModal(true); return; }

    let pkgId = packageId;
    if (!pkgId) {
      if (packages.length === 0) {
        toast.error('This coach has no active subscription packages.');
        return;
      }
      if (packages.length === 1) {
        pkgId = packages[0]._id;
      } else {
        setPackageModalOpen(true);
        return;
      }
    }

    setSubscribing(true);
    try {
      const res = await createCheckoutSessionService(pkgId);
      const url = res.data?.data?.url || res.data?.url;
      if (url) window.location.href = url;
      else toast.error('Could not create checkout session.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to initiate subscription.');
    } finally {
      setSubscribing(false);
    }
  };

  const joinedYear = coach?.createdAt ? new Date(coach.createdAt).getFullYear() : null;
  const avatarSrc = coach?.avatar || getPlaceholderAvatar(coach?._id?.toString());

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', color: '#fff' }}>
      <Box
        id="scroll-sentinel"
        sx={{ position: 'absolute', top: 0, height: '10px', width: '100%', pointerEvents: 'none', zIndex: -1 }}
      />
      <LandingNavbar />

      {loading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <CircularProgress color="primary" />
        </Box>
      ) : error || !coach ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontSize: '48px', mb: 2 }}>😕</Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '20px', mb: 1 }}>
              {t('coaches.coach_not_found')}
            </Typography>
            <Button onClick={() => navigate('/coaches')} sx={{ color: 'primary.main', textTransform: 'none' }}>
              {t('coaches.back_to_coaches')}
            </Button>
          </Box>
        </Box>
      ) : (
        <>
          {/* Cover — extends behind the fixed navbar */}
          <Box
            sx={{
              height: { xs: 300, md: 420 },
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box
              component="img"
              src={avatarSrc}
              alt=""
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'blur(22px)',
                transform: 'scale(1.18)',
              }}
            />
            {/* dark overlay */}
            <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.55)' }} />
            {/* subtle green tint at bottom */}
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, transparent 40%, rgba(10,31,17,0.85) 100%)',
              }}
            />
          </Box>

          <Container maxWidth="lg">
            {/* Profile Header */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: { xs: 'flex-start', md: 'flex-end' },
                gap: 3,
                mt: { xs: -5, md: -7 },
                mb: 6,
                position: 'relative',
                zIndex: 1,
              }}
            >
              <Avatar
                src={avatarSrc}
                alt={coach.fullName}
                sx={{
                  width: { xs: 88, md: 112 },
                  height: { xs: 88, md: 112 },
                  border: `3px solid ${theme.palette.primary.main}`,
                  boxShadow: '0 0 0 4px rgba(0,0,0,0.5)',
                }}
              />

              <Box sx={{ flex: 1, pb: 1 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: { xs: '22px', md: '30px' } }}>
                    {coach.fullName}
                  </Typography>
                  {coach.fitnessGoal && (
                    <Chip
                      label={coach.fitnessGoal}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(14,128,73,0.2)',
                        color: theme.palette.primary.main,
                        border: '1px solid rgba(14,128,73,0.35)',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Box>
                <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', mb: 1.5 }}>
                  {t('coaches.professional_coach')}
                </Typography>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <PeopleIcon sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 16 }} />
                    <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
                      {coach.clientCount} {t('coaches.clients')}
                    </Typography>
                  </Box>
                  {joinedYear && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <CalendarTodayIcon sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 15 }} />
                      <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
                        {t('coaches.joined')} {joinedYear}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>

            {/* About + Sidebar */}
            <Box sx={{ pb: 12 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 300px' }, gap: 4 }}>

                {/* Left: Bio + expertise */}
                <Box>
                  <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '18px', mb: 2 }}>
                    {t('coaches.about')} {coach.fullName?.split(' ')[0]}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '15px', lineHeight: 1.9, mb: 3 }}>
                    {coach.bio ||
                      (coach.fitnessGoal
                        ? `${coach.fullName} is a professional coach specializing in ${coach.fitnessGoal}. Passionate about helping clients reach their fitness goals through personalized guidance and evidence-based training methods.`
                        : `${coach.fullName} is a certified professional coach dedicated to helping clients achieve their fitness goals through personalized training and nutrition guidance.`)
                    }
                  </Typography>

                  {/* Specializations */}
                  {(coach.specializations?.length > 0 || coach.fitnessGoal) && (
                    <Box sx={{ mb: 3 }}>
                      <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: '14px', mb: 1.5 }}>
                        {t('coaches.specializations')}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {(coach.specializations?.length > 0 ? coach.specializations : [coach.fitnessGoal]).map((s) => (
                          <Chip key={s} label={s} sx={{ bgcolor: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '13px' }} />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {/* Certifications */}
                  {coach.certifications?.length > 0 && (
                    <Box sx={{ mb: 3 }}>
                      <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: '14px', mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <WorkspacePremiumIcon sx={{ fontSize: 16, color: theme.palette.primary.main }} />
                        Certifications
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                        {coach.certifications.map((c) => (
                          <Box key={c} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: theme.palette.primary.main, flexShrink: 0 }} />
                            <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>{c}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}

                  {/* Social links */}
                  {coach.socialLinks && Object.values(coach.socialLinks).some(Boolean) && (
                    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                      {coach.socialLinks.instagram && (
                        <Box component="a" href={coach.socialLinks.instagram.startsWith('http') ? coach.socialLinks.instagram : `https://${coach.socialLinks.instagram}`} target="_blank" rel="noopener noreferrer"
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: '#e1306c', textDecoration: 'none', fontSize: '13px', '&:hover': { opacity: 0.8 } }}>
                          <Instagram sx={{ fontSize: 18 }} /> Instagram
                        </Box>
                      )}
                      {coach.socialLinks.twitter && (
                        <Box component="a" href={coach.socialLinks.twitter.startsWith('http') ? coach.socialLinks.twitter : `https://${coach.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer"
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: '#1da1f2', textDecoration: 'none', fontSize: '13px', '&:hover': { opacity: 0.8 } }}>
                          <Twitter sx={{ fontSize: 18 }} /> Twitter
                        </Box>
                      )}
                      {coach.socialLinks.youtube && (
                        <Box component="a" href={coach.socialLinks.youtube.startsWith('http') ? coach.socialLinks.youtube : `https://${coach.socialLinks.youtube}`} target="_blank" rel="noopener noreferrer"
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: '#ff0000', textDecoration: 'none', fontSize: '13px', '&:hover': { opacity: 0.8 } }}>
                          <YouTube sx={{ fontSize: 18 }} /> YouTube
                        </Box>
                      )}
                      {coach.socialLinks.website && (
                        <Box component="a" href={coach.socialLinks.website.startsWith('http') ? coach.socialLinks.website : `https://${coach.socialLinks.website}`} target="_blank" rel="noopener noreferrer"
                          sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '13px', '&:hover': { opacity: 0.8 } }}>
                          <Language sx={{ fontSize: 18 }} /> Website
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>

                {/* Right: Sidebar */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

                  {/* Stats */}
                  <Box
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '14px',
                      p: 2.5,
                    }}
                  >
                    <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: '14px', mb: 2 }}>
                      Coach Stats
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                          {t('coaches.clients')}
                        </Typography>
                        <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>
                          {coach.clientCount}
                        </Typography>
                      </Box>
                      {coach.gender && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Gender</Typography>
                          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{coach.gender}</Typography>
                        </Box>
                      )}
                      {coach.experience != null && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Experience</Typography>
                          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{coach.experience} yrs</Typography>
                        </Box>
                      )}
                      {joinedYear && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Member since</Typography>
                          <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{joinedYear}</Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  {/* Subscribe CTA */}
                  <Box
                    sx={{
                      bgcolor: 'rgba(14,128,73,0.1)',
                      border: '1px solid rgba(14,128,73,0.25)',
                      borderRadius: '14px',
                      p: 2.5,
                      textAlign: 'center',
                    }}
                  >
                    <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', mb: 2 }}>
                      Ready to start your journey?
                    </Typography>
                    <Button
                      fullWidth
                      variant="contained"
                      disabled={subscribing}
                      onClick={() => handleSubscribe()}
                      sx={{
                        bgcolor: theme.palette.primary.main,
                        color: '#000',
                        fontWeight: 800,
                        borderRadius: '10px',
                        textTransform: 'none',
                        '&:hover': { bgcolor: 'white' },
                      }}
                    >
                      {subscribing
                        ? <CircularProgress size={18} sx={{ color: '#000' }} />
                        : t('coaches.subscribe')}
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Container>
        </>
      )}

      {/* Auth required modal */}
      <Dialog
        open={authModal}
        onClose={() => setAuthModal(false)}
        PaperProps={{
          sx: {
            bgcolor: '#111213',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px',
            px: { xs: 2, sm: 1 },
            py: 1,
            maxWidth: 400,
            width: '100%',
            m: 2,
          },
        }}
        slotProps={{ backdrop: { sx: { backdropFilter: 'blur(6px)', bgcolor: 'rgba(0,0,0,0.7)' } } }}
      >
        <DialogContent sx={{ pt: 4, pb: 3, px: 3, textAlign: 'center' }}>
          {/* Close */}
          <IconButton
            onClick={() => setAuthModal(false)}
            size="small"
            sx={{
              position: 'absolute', top: 14, right: 14,
              color: 'rgba(255,255,255,0.35)',
              '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.07)' },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          {/* Icon */}
          <Box
            sx={{
              width: 64, height: 64, borderRadius: '18px',
              bgcolor: `${theme.palette.primary.main}18`,
              border: `1px solid ${theme.palette.primary.main}35`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 3,
            }}
          >
            <LockOutlinedIcon sx={{ color: theme.palette.primary.main, fontSize: 28 }} />
          </Box>

          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '20px', mb: 1, letterSpacing: '-0.01em' }}>
            Sign up to Subscribe
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', lineHeight: 1.7, mb: 3.5 }}>
            Create your free account to start your fitness journey
            {coach?.fullName ? ` with ${coach.fullName}` : ''}.
          </Typography>

          {/* Coach preview */}
          {coach && (
            <Box
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                bgcolor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '12px',
                p: 1.5, mb: 3.5, textAlign: 'left',
              }}
            >
              <Avatar
                src={avatarSrc}
                alt={coach.fullName}
                sx={{ width: 42, height: 42, border: `2px solid ${theme.palette.primary.main}` }}
              />
              <Box>
                <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>
                  {coach.fullName}
                </Typography>
                <Typography sx={{ color: theme.palette.primary.main, fontSize: '11px', fontWeight: 600, opacity: 0.8 }}>
                  {coach.fitnessGoal || 'Professional Coach'}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Actions */}
          <Button
            fullWidth
            variant="contained"
            onClick={() => navigate('/register')}
            sx={{
              bgcolor: theme.palette.primary.main,
              color: '#000',
              fontWeight: 800,
              fontSize: '15px',
              borderRadius: '12px',
              py: 1.5,
              textTransform: 'none',
              mb: 1.5,
              '&:hover': { bgcolor: '#fff' },
            }}
          >
            Join Now — It's Free
          </Button>
          <Button
            fullWidth
            variant="text"
            onClick={() => navigate('/login')}
            sx={{
              color: 'rgba(255,255,255,0.5)',
              fontWeight: 600,
              fontSize: '14px',
              textTransform: 'none',
              borderRadius: '12px',
              py: 1.25,
              '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' },
            }}
          >
            Already have an account? Log in
          </Button>
        </DialogContent>
      </Dialog>

      {/* Role restriction modal — logged-in but not a client */}
      <Dialog
        open={roleModal}
        onClose={() => setRoleModal(false)}
        PaperProps={{
          sx: {
            bgcolor: '#111213',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px',
            px: { xs: 2, sm: 1 },
            py: 1,
            maxWidth: 400,
            width: '100%',
            m: 2,
          },
        }}
        slotProps={{ backdrop: { sx: { backdropFilter: 'blur(6px)', bgcolor: 'rgba(0,0,0,0.7)' } } }}
      >
        <DialogContent sx={{ pt: 4, pb: 3, px: 3, textAlign: 'center' }}>
          <IconButton
            onClick={() => setRoleModal(false)}
            size="small"
            sx={{ position: 'absolute', top: 14, right: 14, color: 'rgba(255,255,255,0.35)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.07)' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          <Box
            sx={{
              width: 64, height: 64, borderRadius: '18px',
              bgcolor: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 3,
            }}
          >
            <LockOutlinedIcon sx={{ color: '#ef4444', fontSize: 28 }} />
          </Box>

          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '20px', mb: 1, letterSpacing: '-0.01em' }}>
            Clients Only
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', lineHeight: 1.7, mb: 3.5 }}>
            Subscribing to a coach is available for client accounts only.
            {user?.role === 'Coach' ? ' Coaches cannot subscribe to other coaches.' : ' Admin accounts cannot subscribe to coaches.'}
          </Typography>

          <Button
            fullWidth
            variant="text"
            onClick={() => setRoleModal(false)}
            sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: '14px', textTransform: 'none', borderRadius: '12px', py: 1.25, '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.05)' } }}
          >
            Got it
          </Button>
        </DialogContent>
      </Dialog>

      {/* Package Selection Dialog */}
      <Dialog
        open={packageModalOpen}
        onClose={() => setPackageModalOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: '#111213',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px',
            px: { xs: 2, sm: 1 },
            py: 1,
            maxWidth: 500,
            width: '100%',
            m: 2,
          },
        }}
        slotProps={{ backdrop: { sx: { backdropFilter: 'blur(6px)', bgcolor: 'rgba(0,0,0,0.7)' } } }}
      >
        <DialogContent sx={{ pt: 4, pb: 3, px: 3 }}>
          <IconButton
            onClick={() => setPackageModalOpen(false)}
            size="small"
            sx={{ position: 'absolute', top: 14, right: 14, color: 'rgba(255,255,255,0.35)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.07)' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>

          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '22px', mb: 2, textAlign: 'center', letterSpacing: '-0.01em' }}>
            Choose a Coaching Plan
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', lineHeight: 1.7, mb: 3, textAlign: 'center' }}>
            Select one of the coaching packages offered by {coach?.fullName || 'this coach'}.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
            {packages.map((pkg) => (
              <Box
                key={pkg._id}
                sx={{
                  p: 2,
                  bgcolor: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2,
                  '&:hover': {
                    border: `1px solid ${theme.palette.primary.main}40`,
                    bgcolor: 'rgba(255,255,255,0.03)'
                  }
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '15px' }}>
                    {pkg.title}
                  </Typography>
                  {pkg.description && (
                    <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', mt: 0.5 }}>
                      {pkg.description}
                    </Typography>
                  )}
                  <Typography sx={{ color: theme.palette.primary.main, fontWeight: 600, fontSize: '13px', mt: 0.5 }}>
                    {pkg.durationDays} Days Duration
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                  <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '18px', mb: 1 }}>
                    ${pkg.price}
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    disabled={subscribing}
                    onClick={() => {
                      setPackageModalOpen(false);
                      handleSubscribe(pkg._id);
                    }}
                    sx={{
                      bgcolor: theme.palette.primary.main,
                      color: '#000',
                      fontWeight: 700,
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '12px',
                      '&:hover': { bgcolor: 'white' },
                    }}
                  >
                    Select
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        </DialogContent>
      </Dialog>

      <LandingFooter />
    </Box>
  );
}
