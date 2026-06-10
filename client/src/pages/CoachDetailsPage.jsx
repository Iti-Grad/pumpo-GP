import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import ThemeSwitcher from '../components/ui/ThemeSwitcher';
import {
  Box, Typography, Container, Avatar, Chip, Button,
  Tab, Tabs, Divider, useTheme,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import PeopleIcon from '@mui/icons-material/People';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import { coaches } from '../data/coaches';

export default function CoachDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [tab, setTab] = useState(0);
  const theme = useTheme();
  const isArabic = lang === 'ar';

  const coach = coaches.find((c) => c.id === Number(id));
  const name = isArabic ? coach?.name_ar || coach?.name : coach?.name;
  const title = isArabic ? coach?.title_ar || coach?.title : coach?.title;
  const fullBio = isArabic ? coach?.fullBio_ar || coach?.bio_ar || coach?.fullBio : coach?.fullBio;
  const tags = isArabic && coach?.tags_ar ? coach.tags_ar : coach?.tags;
  const specialtyLabel = isArabic
    ? coach?.specialty_ar || (coach?.specialty ? t(`specialty.${coach.specialty}`) : coach?.specialty)
    : coach?.specialty;
  const achievements = isArabic && coach?.achievements_ar ? coach.achievements_ar : coach?.achievements;

  if (!coach) {
    return (
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.primary' }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography sx={{ color: 'text.secondary', fontSize: '48px', mb: 2 }}>😕</Typography>
          <Typography sx={{ color: 'text.primary', fontSize: '20px', mb: 1 }}>{t('coach_not_found')}</Typography>
          <Button onClick={() => navigate('/coaches')} sx={(theme) => ({ color: theme.palette.primary.main, textTransform: 'none' })}>
            {t('back_to_coaches')}
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box dir={isArabic ? 'rtl' : 'ltr'} sx={{ bgcolor: 'background.default', minHeight: '100vh', color: 'text.primary' }}>
      <LanguageSwitcher />
      <ThemeSwitcher />
      {/* Hero Banner */}
      <Box sx={{ position: 'relative', height: { xs: 240, md: 340 }, overflow: 'hidden' }}>
        <Box
          component="img"
          src={coach.coverImage}
          alt={name}
          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Box
          sx={(theme) => ({
            position: 'absolute',
            inset: 0,
            background: theme.palette.mode === 'dark'
              ? 'linear-gradient(to bottom, rgba(10,10,10,0.3) 0%, rgba(10,10,10,0.95) 100%)'
              : 'linear-gradient(to bottom, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.9) 100%)',
          })}
        />
        {/* Back button */}
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/coaches')}
          sx={(theme) => ({
            position: 'absolute',
            top: 20,
            left: 20,
            color: theme.palette.text.primary,
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
            backdropFilter: 'blur(8px)',
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 600,
            border: theme.palette.mode === 'dark' ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(0,0,0,0.12)',
            '&:hover': { bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)' },
          })}
        >
          {t('all_coaches')}
        </Button>
      </Box>

      <Container maxWidth="lg">
        {/* Profile Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            gap: 3,
            mt: { xs: -6, md: -8 },
            mb: 5,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Avatar
            src={coach.avatar}
            alt={name}
            sx={(theme) => ({
              width: { xs: 88, md: 112 },
              height: { xs: 88, md: 112 },
              border: `3px solid ${theme.palette.primary.main}`,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 0 0 4px rgba(0,0,0,0.65)'
                : '0 0 0 4px rgba(0,0,0,0.12)',
            })}
          />

          <Box sx={{ flex: 1, pb: 1 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <Typography sx={{ color: 'text.primary', fontWeight: 800, fontSize: { xs: '22px', md: '30px' } }}>
                {name}
              </Typography>
              <Chip
                label={specialtyLabel}
                size="small"
                sx={(theme) => ({
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(14, 128, 73, 0.15)' : 'rgba(14, 128, 73, 0.12)',
                  color: theme.palette.primary.main,
                  border: '1px solid rgba(14, 128, 73, 0.3)',
                  fontSize: '12px',
                  fontWeight: 600,
                })}
              />
            </Box>
            <Typography sx={{ color: 'text.secondary', fontSize: '15px', mb: 1.5 }}>{title}</Typography>

            {/* Quick Stats */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <StarIcon sx={(theme) => ({ color: theme.palette.primary.main, fontSize: 16 })} />
                <Typography sx={{ color: 'text.primary', fontWeight: 700, fontSize: '14px' }}>{coach.rating}</Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '13px' }}>({coach.reviews} {t('reviews')})</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <PeopleIcon sx={{ color: 'text.secondary', fontSize: 16 }} />
                <Typography sx={{ color: 'text.secondary', fontSize: '14px' }}>{coach.clients} {t('clients')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <WorkspacePremiumIcon sx={{ color: 'text.secondary', fontSize: 16 }} />
                <Typography sx={{ color: 'text.secondary', fontSize: '14px' }}>{coach.experience} {t('experience')}</Typography>
              </Box>
            </Box>
          </Box>

          {/* CTA */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 180 }}>
            <Button
              fullWidth
              variant="contained"
              sx={(theme) => ({
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                fontWeight: 800,
                fontSize: '15px',
                borderRadius: '12px',
                py: 1.5,
                textTransform: 'none',
                '&:hover': { bgcolor: theme.palette.primary.dark },
              })}
            >
              {t('book_session')}
            </Button>
            <Button
              fullWidth
              variant="outlined"
              sx={{
                color: 'text.primary',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                py: 1.25,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '14px',
                '&:hover': { borderColor: 'text.secondary', bgcolor: 'action.hover' },
              }}
            >
              {t('message_coach')}
            </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', mb: 4 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{
              '& .MuiTab-root': { color: 'text.secondary', textTransform: 'none', fontWeight: 600, fontSize: '14px', minWidth: 0, mr: 3 },
              '& .Mui-selected': { color: `${theme.palette.primary.main} !important` },
              '& .MuiTabs-indicator': { bgcolor: theme.palette.primary.main },
            }}
          >
            <Tab label={t('about')} />
            <Tab label={t('programs')} />
            <Tab label={t('achievements')} />
          </Tabs>
        </Box>

        {/* Tab Panels */}
        <Box sx={{ pb: 10 }}>
          {/* About */}
          {tab === 0 && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 320px' }, gap: 4 }}>
              <Box>
                <Typography sx={{ color: 'text.primary', fontWeight: 700, fontSize: '18px', mb: 2 }}>
                  {t('about')} {name.split(' ')[0]}
                </Typography>
                {fullBio?.split('\n\n').map((para, i) => (
                  <Typography key={i} sx={{ color: 'text.secondary', fontSize: '15px', lineHeight: 1.8, mb: 2 }}>
                    {para}
                  </Typography>
                ))}

                {/* Tags */}
                <Box sx={{ mt: 3 }}>
                  <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '14px', mb: 1.5 }}>
                    {t('specializations')}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {tags?.map((tag) => (
                      <Chip
                        key={tag}
                        label={tag}
                        sx={{
                          bgcolor: 'action.hover',
                          color: 'text.secondary',
                          border: '1px solid',
                          borderColor: 'divider',
                          fontSize: '13px',
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              </Box>

              {/* Sidebar */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Socials */}
                <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 2.5 }}>
                  <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '14px', mb: 2 }}>
                    {t('social_media')}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <InstagramIcon sx={(theme) => ({ color: theme.palette.primary.main, fontSize: 18 })} />
                      <Typography sx={{ color: 'text.secondary', fontSize: '13px' }}>{coach.socials.instagram}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <YouTubeIcon sx={(theme) => ({ color: theme.palette.primary.main, fontSize: 18 })} />
                      <Typography sx={{ color: 'text.secondary', fontSize: '13px' }}>{coach.socials.youtube}</Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Starting price */}
                <Box
                  sx={{
                    bgcolor: 'action.hover',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '14px',
                    p: 2.5,
                    textAlign: 'center',
                  }}
                >
                  <Typography sx={{ color: 'text.secondary', fontSize: '12px', mb: 0.5 }}>{t('starting_from')}</Typography>
                  <Typography sx={{ color: theme.palette.primary.main, fontWeight: 800, fontSize: '36px', lineHeight: 1 }}>
                    ${coach.price}
                    <Typography component="span" sx={{ color: 'text.secondary', fontSize: '14px', fontWeight: 400 }}>
                      {t('per_month')}
                    </Typography>
                  </Typography>
                  <Button
                    fullWidth
                    variant="contained"
                    sx={(theme) => ({
                      mt: 2,
                      bgcolor: theme.palette.primary.main,
                      color: theme.palette.primary.contrastText,
                      fontWeight: 800,
                      borderRadius: '10px',
                      textTransform: 'none',
                      '&:hover': { bgcolor: theme.palette.primary.dark },
                    })}
                  >
                    {t('get_started')}
                  </Button>
                </Box>
              </Box>
            </Box>
          )}

          {/* Programs */}
          {tab === 1 && (
            <Box>
              <Typography sx={{ color: 'text.primary', fontWeight: 700, fontSize: '18px', mb: 3 }}>
                {t('available_programs')}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
                {coach.programs.map((program, i) => (
                  <Box
                    key={i}
                    sx={{
                      bgcolor: 'background.paper',
                    border: i === 0 ? '1px solid rgba(14, 128, 73, 0.3)' : '1px solid',
                    borderColor: i === 0 ? 'rgba(14, 128, 73, 0.3)' : 'divider',
                    borderRadius: '16px',
                    p: 3,
                    position: 'relative',
                    transition: 'border 0.2s',
                    '&:hover': { borderColor: i === 0 ? 'rgba(14, 128, 73, 0.4)' : 'rgba(0,0,0,0.12)' },
                    }}
                  >
                    {i === 0 && (
                      <Chip
                        label={t('most_popular')}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: -12,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          bgcolor: theme.palette.primary.main,
                          color: theme.palette.primary.contrastText,
                          fontWeight: 700,
                          fontSize: '11px',
                        }}
                      />
                    )}
                    <Typography sx={{ color: 'text.primary', fontWeight: 700, fontSize: '16px', mb: 0.5 }}>
                      {isArabic ? program.name_ar || program.name : program.name}
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', fontSize: '12px', mb: 2 }}>
                      {isArabic ? program.duration_ar || program.duration : program.duration}
                    </Typography>
                    <Divider sx={{ borderColor: 'divider', mb: 2 }} />
                    <Typography sx={{ color: 'text.secondary', fontSize: '13px', lineHeight: 1.7, mb: 3 }}>
                      {isArabic ? program.description_ar || program.description : program.description}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography sx={{ color: 'text.primary', fontWeight: 800, fontSize: '22px' }}>
                        ${program.price}
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{
                          bgcolor: i === 0 ? theme.palette.primary.main : 'action.selected',
                          color: i === 0 ? theme.palette.primary.contrastText : 'text.secondary',
                          border: i === 0 ? 'none' : '1px solid',
                          borderColor: i === 0 ? 'transparent' : 'divider',
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontWeight: 700,
                          boxShadow: 'none',
                          '&:hover': { bgcolor: i === 0 ? theme.palette.primary.dark : 'action.hover', boxShadow: 'none' },
                        }}
                      >
                        {t('enroll')}
                      </Button>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {/* Achievements */}
          {tab === 2 && (
            <Box>
              <Typography sx={{ color: 'text.primary', fontWeight: 700, fontSize: '18px', mb: 3 }}>
                {t('certifications')}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 560 }}>
                {achievements.map((ach, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      bgcolor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '12px',
                      p: 2,
                    }}
                  >
                    <CheckCircleIcon sx={{ color: theme.palette.primary.main, fontSize: 22, flexShrink: 0 }} />
                    <Typography sx={{ color: 'text.secondary', fontSize: '14px', fontWeight: 500 }}>
                      {ach}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Container>
    </Box>
  );
}
