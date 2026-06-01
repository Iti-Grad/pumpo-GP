import { Box, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import MainLayout from '../components/layout/MainLayout';
import CreatePost from '../components/community/CreatePost';
import PostCard from '../components/community/PostCard';
import CoachingWidget from '../components/community/CoachingWidget';
import StatsWidget from '../components/community/StatsWidget';

export default function Community() {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();

  const POSTS = [
    {
      id: 1,
      name: t('community.posts.post1.name'),
      time: `${t('community.posts.post1.time')} ${t('community.posts.minutes_ago')}`,
      text: t('community.posts.post1.text'),
      hasImage: true,
      likes: 1200,
      comments: 84,
      isPro: true,
    },
    {
      id: 2,
      name: t('community.posts.post2.name'),
      time: `${t('community.posts.post2.time')} ${t('community.posts.minutes_ago')}`,
      text: t('community.posts.post2.text'),
      hasImage: false,
      likes: 463,
      comments: 12,
      isPro: false,
    },
  ];

  return (
    <MainLayout>
      
      <Box
        sx={{
          mx: { xs: -2, sm: -3, md: -4 },
          px: { xs: 1, sm: 1.5, md: 2 },
          direction: isRTL ? 'rtl' : 'ltr',
        }}
      >
        <Grid
          container
          spacing={2}
          alignItems="flex-start"
          sx={{
            flexDirection: {
              xs: 'column',
              md: isRTL ? 'row-reverse' : 'row',
            },
            flexWrap: 'nowrap',         
          }}
        >
          {/* ── Feed ── */}
          <Grid item xs={12} md={7} sx={{ minWidth: 0, flex: '1 1 auto' }}>
            <CreatePost />
            {POSTS.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </Grid>

          {/* ── Right panel ── */}
          <Grid
            item
            md={5}
            sx={{
              display: { xs: 'none', md: 'block' },  
              flex: '0 0 320px',                      
              maxWidth: 320,
            }}
          >
            <CoachingWidget />
            <StatsWidget />
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
}
