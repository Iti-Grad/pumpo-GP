import { Box, Typography, Chip, useTheme } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

function getPlaceholderAvatar(coachId) {
  const hex = (coachId || '').slice(-2);
  const n = (parseInt(hex, 16) % 70) + 1;
  const gender = parseInt((coachId || '0').slice(-1), 16) % 2 === 0 ? 'men' : 'women';
  return `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;
}

export default function CoachCard({ coach }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();

  const name = coach.fullName || coach.username || 'Coach';
  const specialty = coach.fitnessGoal || null;
  const clientCount = coach.clientCount ?? 0;
  const coachId = coach._id;
  const avatarSrc = coach.avatar || getPlaceholderAvatar(coachId?.toString());
  const ArrowIcon = isRTL ? ArrowBackIcon : ArrowForwardIcon;

  return (
    <Box
      onClick={() => navigate(`/coaches/${coachId}`)}
      sx={{
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        cursor: 'pointer',
        bgcolor: '#111213',
        border: '1px solid rgba(255,255,255,0.07)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-8px)',
          border: `1px solid ${theme.palette.primary.main}60`,
          boxShadow: `0 24px 64px rgba(14,128,73,0.22), 0 0 0 1px ${theme.palette.primary.main}20`,
          '& .photo': { transform: 'scale(1.06)' },
          '& .arrow-btn': {
            bgcolor: theme.palette.primary.main,
            color: '#000',
            transform: 'translateX(2px)',
          },
        },
      }}
    >
      {/* Photo area */}
      <Box sx={{ position: 'relative', height: 210, overflow: 'hidden' }}>
        <Box
          className="photo"
          component="img"
          src={avatarSrc}
          alt={name}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transition: 'transform 0.5s ease',
            display: 'block',
          }}
        />
        {/* Bottom fade into card bg */}
        <Box sx={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 40%, rgba(17,18,19,0.92) 100%)',
        }} />

        {/* Specialty chip — top right */}
        {specialty && (
          <Chip
            label={specialty}
            size="small"
            sx={{
              position: 'absolute',
              top: 12, right: 12,
              bgcolor: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(12px)',
              color: theme.palette.primary.main,
              border: `1px solid ${theme.palette.primary.main}50`,
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.03em',
              height: 24,
            }}
          />
        )}

        {/* Client count badge — bottom left overlapping boundary */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 12, left: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
          }}
        >
          <PeopleIcon sx={{ color: 'rgba(255,255,255,0.55)', fontSize: 13 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '12px', fontWeight: 600 }}>
            {clientCount} {t('coaches.clients')}
          </Typography>
        </Box>
      </Box>

      {/* Info row */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 2.5,
        py: 2,
      }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: '#fff',
              fontWeight: 800,
              fontSize: '16px',
              letterSpacing: '-0.01em',
              lineHeight: 1.25,
              mb: 0.3,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {name}
          </Typography>
          <Typography sx={{ color: theme.palette.primary.main, fontSize: '11px', fontWeight: 700, opacity: 0.85, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            {t('coaches.professional_coach')}
          </Typography>
        </Box>

        {/* Arrow CTA */}
        <Box
          className="arrow-btn"
          onClick={(e) => { e.stopPropagation(); navigate(`/coaches/${coachId}`); }}
          sx={{
            flexShrink: 0,
            ml: 1.5,
            width: 38,
            height: 38,
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255,255,255,0.6)',
            transition: 'all 0.3s ease',
          }}
        >
          <ArrowIcon sx={{ fontSize: 17 }} />
        </Box>
      </Box>
    </Box>
  );
}
