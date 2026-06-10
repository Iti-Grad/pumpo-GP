
import { Box, Typography, Chip, Avatar, Button, useTheme } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleIcon from '@mui/icons-material/People';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function CoachCard({ coach }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const isArabic = lang === 'ar';

  const name = isArabic ? coach.name_ar || coach.name : coach.name;
  const specialtyLabel = isArabic
    ? coach.specialty_ar || t(`specialty.${coach.specialty}`)
    : coach.specialty;
  const title = isArabic ? coach.title_ar || coach.title : coach.title;
  const bio = isArabic ? coach.bio_ar || coach.bio : coach.bio;
  const tags = isArabic && coach.tags_ar ? coach.tags_ar : coach.tags;

  return (
    <Box
      onClick={() => navigate(`/coaches/${coach.id}`)}
      sx={{
        bgcolor: theme.palette.mode === 'dark' ? '#141414' : theme.palette.background.paper,
        border: theme.palette.mode === 'dark' ? '1px solid #1E1E1E' : `1px solid ${theme.palette.divider}`,
        borderRadius: '16px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        '&:hover': {
          border: `1px solid ${theme.palette.primary.main}`,
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 40px ${theme.palette.mode === 'dark' ? 'rgba(14, 128, 73, 0.12)' : 'rgba(14, 128, 73, 0.18)'}`,
        },
      }}
    >
      {/* Cover Image */}
      <Box sx={{ position: 'relative', height: 160, overflow: 'hidden' }}>
        <Box
          component="img"
          src={coach.coverImage}
          alt={coach.name}
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(to bottom, transparent 40%, #141414 100%)'
              : 'linear-gradient(to bottom, transparent 40%, rgba(255,255,255,0.95) 100%)',
          }}
        />
        <Chip
          label={specialtyLabel}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(14, 128, 73, 0.15)' : 'rgba(14, 128, 73, 0.12)',
            color: theme.palette.primary.main,
            border: `1px solid rgba(14, 128, 73, 0.3)`,
            fontSize: '11px',
            fontWeight: 600,
            backdropFilter: 'blur(8px)',
          }}
        />
      </Box>

      {/* Content */}
      <Box sx={{ p: 2.5 }}>
        {/* Avatar + Name */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar
            src={coach.avatar}
            alt={coach.name}
            sx={{
              width: 44,
              height: 44,
              border: `2px solid ${theme.palette.primary.main}`,
            }}
          />
          <Box>
            <Typography
              sx={{ color: theme.palette.text.primary, fontWeight: 700, fontSize: '15px', lineHeight: 1.2 }}
            >
              {name}
            </Typography>
            <Typography sx={{ color: theme.palette.text.secondary, fontSize: '12px' }}>
              {title}
            </Typography>
          </Box>
        </Box>

        {/* Bio */}
        <Typography
          sx={{
            color: theme.palette.text.secondary,
            fontSize: '13px',
            lineHeight: 1.6,
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {bio}
        </Typography>

        {/* Stats */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarIcon sx={{ color: theme.palette.primary.main, fontSize: 14 }} />
            <Typography sx={{ color: theme.palette.primary.main, fontSize: '13px', fontWeight: 700 }}>
              {coach.rating}
            </Typography>
            <Typography sx={{ color: '#555', fontSize: '12px' }}>
              ({coach.reviews} {t('reviews')})
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PeopleIcon sx={{ color: '#555', fontSize: 14 }} />
            <Typography sx={{ color: '#888', fontSize: '12px' }}>
              {coach.clients} {t('clients')}
            </Typography>
          </Box>
        </Box>

        {/* Tags */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2.5 }}>
          {tags.slice(0, 3).map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              sx={{
                bgcolor: theme.palette.mode === 'dark' ? '#1A1A1A' : '#F3F7F2',
                color: theme.palette.text.secondary,
                border: `1px solid ${theme.palette.divider}`,
                fontSize: '11px',
                height: '24px',
              }}
            />
          ))}
        </Box>

        {/* Price + CTA */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography sx={{ color: theme.palette.text.secondary, fontSize: '11px' }}>{t('starting_from')}</Typography>
            <Typography sx={{ color: theme.palette.text.primary, fontWeight: 800, fontSize: '18px' }}>
              ${coach.price}
              <Typography component="span" sx={{ color: theme.palette.text.secondary, fontSize: '12px', fontWeight: 400 }}>
                {t('per_month')}
              </Typography>
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/coaches/${coach.id}`);
            }}
            sx={{
              bgcolor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
              fontWeight: 700,
              fontSize: '13px',
              borderRadius: '10px',
              px: 2.5,
              py: 1,
              textTransform: 'none',
              '&:hover': { bgcolor: theme.palette.primary.dark },
            }}
          >
            {t('view_profile')}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}