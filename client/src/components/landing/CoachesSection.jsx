import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, CircularProgress } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PeopleIcon from '@mui/icons-material/People';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { fetchCoachesService } from '../../services/coaches.service';

function getPlaceholderAvatar(coachId) {
  const hex = (coachId || '').slice(-2);
  const n = (parseInt(hex, 16) % 70) + 1;
  const gender = parseInt((coachId || '0').slice(-1), 16) % 2 === 0 ? 'men' : 'women';
  return `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;
}

function CoachPreviewCard({ coach, onClick, t, isRTL }) {
  const avatarSrc = coach.avatar || getPlaceholderAvatar(coach._id?.toString());
  const ArrowIcon = isRTL ? ArrowBackIcon : ArrowForwardIcon;

  return (
    <Box
      onClick={onClick}
      sx={{
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        cursor: 'pointer',
        bgcolor: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.1)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-8px)',
          border: '1px solid rgba(200,241,53,0.45)',
          boxShadow: '0 24px 64px rgba(14,128,73,0.25)',
          '& .coach-img': { transform: 'scale(1.07)' },
          '& .view-arrow': {
            bgcolor: '#C8F135',
            color: '#000',
            borderColor: '#C8F135',
          },
        },
      }}
    >
      {/* Photo */}
      <Box sx={{ position: 'relative', height: 220, overflow: 'hidden' }}>
        <Box
          className="coach-img"
          component="img"
          src={avatarSrc}
          alt={coach.fullName}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            display: 'block',
            transition: 'transform 0.5s ease',
          }}
        />
        <Box sx={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.75) 100%)',
        }} />
        {coach.fitnessGoal && (
          <Chip
            label={coach.fitnessGoal}
            size="small"
            sx={{
              position: 'absolute',
              top: 14,
              right: isRTL ? 'auto' : 14,
              left: isRTL ? 14 : 'auto',
              bgcolor: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(10px)',
              color: '#C8F135',
              border: '1px solid rgba(200,241,53,0.4)',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              height: 24,
            }}
          />
        )}
        <Box sx={{
          position: 'absolute', bottom: 12,
          left: isRTL ? 'auto' : 14,
          right: isRTL ? 14 : 'auto',
          display: 'flex', alignItems: 'center', gap: 0.6,
        }}>
          <PeopleIcon sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600 }}>
            {coach.clientCount ?? 0} {t('coaches.clients')}
          </Typography>
        </Box>
      </Box>

      {/* Name row */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2.5, py: 2 }}>
        <Box>
          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '16px', letterSpacing: '-0.01em', mb: 0.25 }}>
            {coach.fullName || coach.username}
          </Typography>
          <Typography sx={{ color: '#C8F135', fontSize: '11px', fontWeight: 700, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {t('coaches.professional_coach')}
          </Typography>
        </Box>
        <Box
          className="view-arrow"
          sx={{
            width: 36, height: 36, borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'rgba(255,255,255,0.5)',
            transition: 'all 0.3s ease',
            flexShrink: 0,
          }}
        >
          <ArrowIcon sx={{ fontSize: 16 }} />
        </Box>
      </Box>
    </Box>
  );
}

export default function CoachesSection() {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoachesService({ page: 1, limit: 3 })
      .then(res => setCoaches(res.data?.data?.docs ?? []))
      .catch(() => setCoaches([]))
      .finally(() => setLoading(false));
  }, []);

  const ViewAllIcon = isRTL ? ArrowBackIcon : ArrowForwardIcon;

  return (
    <Box
      dir={isRTL ? 'rtl' : 'ltr'}
      sx={{
        position: 'relative',
        py: { xs: 10, md: 16 },
        overflow: 'hidden',
      }}
    >
      {/* Background gym image */}
      <Box
        component="img"
        src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80"
        alt=""
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          filter: 'blur(2px)',
          transform: 'scale(1.04)',
        }}
      />
      <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(5,8,5,0.88)' }} />
      <Box sx={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, rgba(10,31,17,0.6) 0%, transparent 40%, rgba(5,8,5,0.5) 100%)',
      }} />

      {/* Content */}
      <Box sx={{ position: 'relative', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 4 } }}>

        {/* Header row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 3,
            mb: 8,
          }}
        >
          <Box>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 0.6,
                mb: 2.5,
                borderRadius: '100px',
                border: '1px solid rgba(200,241,53,0.3)',
                bgcolor: 'rgba(200,241,53,0.08)',
              }}
            >
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#C8F135' }} />
              <Typography sx={{ color: '#C8F135', fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                {t('landing.coaches_section.overline')}
              </Typography>
            </Box>

            <Typography
              variant="h2"
              sx={{
                color: '#fff',
                fontWeight: 900,
                fontSize: { xs: '32px', md: '48px' },
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                maxWidth: 520,
              }}
            >
              {t('landing.coaches_section.headline')}{' '}
              <Box
                component="span"
                sx={{
                  color: '#C8F135',
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -2, left: 0, right: 0,
                    height: '3px', borderRadius: '2px',
                    bgcolor: '#C8F135', opacity: 0.35,
                  },
                }}
              >
                {t('landing.coaches_section.headline_accent')}
              </Box>
            </Typography>

            <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '15px', mt: 2, maxWidth: 440, lineHeight: 1.7 }}>
              {t('landing.coaches_section.subtitle')}
            </Typography>
          </Box>

          <Button
            endIcon={<ViewAllIcon />}
            onClick={() => navigate('/coaches')}
            sx={{
              color: '#C8F135',
              border: '1px solid rgba(200,241,53,0.35)',
              borderRadius: '12px',
              px: 3.5,
              py: 1.4,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '14px',
              whiteSpace: 'nowrap',
              backdropFilter: 'blur(8px)',
              bgcolor: 'rgba(200,241,53,0.06)',
              '&:hover': {
                border: '1px solid #C8F135',
                bgcolor: 'rgba(200,241,53,0.12)',
              },
              gap: 1,
            }}
          >
            {t('landing.coaches_section.view_all')}
          </Button>
        </Box>

        {/* Coach cards */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#C8F135' }} />
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: { xs: 2.5, md: 3.5 },
            }}
          >
            {coaches.map((coach) => (
              <CoachPreviewCard
                key={coach._id}
                coach={coach}
                t={t}
                isRTL={isRTL}
                onClick={() => navigate(`/coaches/${coach._id}`)}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
