import { Box, Typography, Chip, Avatar, Button } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import PeopleIcon from '@mui/icons-material/People';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function CoachCard({ coach }) {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const isArabic = lang === 'ar';

  const specialtyLabel = {
    'Strength & Power': t('filter_strength'),
    'Fat Loss': t('filter_fat_loss'),
    'Muscle Building': t('filter_muscle'),
    'Flexibility & Recovery': t('filter_flexibility'),
    'Functional Fitness': t('filter_functional'),
    "Women's Wellness": t('filter_womens'),
  }[coach.specialty] || coach.specialty;

  const title = isArabic ? coach.title_ar || coach.title : coach.title;
  const bio = isArabic ? coach.bio_ar || coach.bio : coach.bio;
  const tags = isArabic && coach.tags_ar ? coach.tags_ar : coach.tags;

  return (
    <Box
      onClick={() => navigate(`/coaches/${coach.id}`)}
      sx={{
        bgcolor: '#141414',
        border: '1px solid #1E1E1E',
        borderRadius: '16px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        '&:hover': {
          border: '1px solid #C8F135',
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 40px rgba(200, 241, 53, 0.1)',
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
            background: 'linear-gradient(to bottom, transparent 40%, #141414 100%)',
          }}
        />
        <Chip
          label={specialtyLabel}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            bgcolor: 'rgba(200, 241, 53, 0.15)',
            color: '#C8F135',
            border: '1px solid rgba(200, 241, 53, 0.3)',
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
              border: '2px solid #C8F135',
            }}
          />
          <Box>
            <Typography
              sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '15px', lineHeight: 1.2 }}
            >
              {coach.name}
            </Typography>
            <Typography sx={{ color: '#666', fontSize: '12px' }}>
              {title}
            </Typography>
          </Box>
        </Box>

        {/* Bio */}
        <Typography
          sx={{
            color: '#888',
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
            <StarIcon sx={{ color: '#C8F135', fontSize: 14 }} />
            <Typography sx={{ color: '#C8F135', fontSize: '13px', fontWeight: 700 }}>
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
                bgcolor: '#1A1A1A',
                color: '#777',
                border: '1px solid #2A2A2A',
                fontSize: '11px',
                height: '24px',
              }}
            />
          ))}
        </Box>

        {/* Price + CTA */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography sx={{ color: '#555', fontSize: '11px' }}>{t('starting_from')}</Typography>
            <Typography sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '18px' }}>
              ${coach.price}
              <Typography component="span" sx={{ color: '#555', fontSize: '12px', fontWeight: 400 }}>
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
              bgcolor: '#C8F135',
              color: '#0A0A0A',
              fontWeight: 700,
              fontSize: '13px',
              borderRadius: '10px',
              px: 2.5,
              py: 1,
              textTransform: 'none',
              '&:hover': { bgcolor: '#D4F550' },
            }}
          >
            {t('view_profile')}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
