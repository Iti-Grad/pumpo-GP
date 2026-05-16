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
      image: null,
      likes: 126,
      comments: 34,
    },
    {
      id: 2,
      name: t('community.posts.post2.name'),
      time: `${t('community.posts.post2.time')} ${t('community.posts.minutes_ago')}`,
      text: t('community.posts.post2.text'),
      image: null,
      likes: 43,
      comments: 11,
    },
  ];

  return (
    <MainLayout>
      <Box sx={{ p: 1, maxWidth: 1000, mx: 'auto', direction: isRTL ? 'rtl' : 'ltr' }}>
        <Grid
          container
          spacing={1}
          sx={{
            flexDirection: {
              xs: 'column',
              md: isRTL ? 'row-reverse' : 'row'
            }
          }}
        >
          {/* Feed */}
          <Grid item xs={12} md={6}>
            <CreatePost />
            {POSTS.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </Grid>

          {/* Stats Widget */}
          <Grid item xs={12} md={3}>
            <StatsWidget />
          </Grid>

          {/* Coaching Widget */}
          <Grid item xs={12} md={3}>
            <CoachingWidget />
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
}