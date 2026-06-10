import { Box } from '@mui/material';
import { useLanguage } from '../context/LanguageContext';
import MainLayout from '../components/layout/MainLayout';
import CreatePost from '../components/community/CreatePost';
import PostCard from '../components/community/PostCard';
import CoachingWidget from '../components/community/CoachingWidget';
import StatsWidget from '../components/community/StatsWidget';

const STICKY_PANEL = {
  display: { xs: 'none', lg: 'flex' },
  flexDirection: 'column',
  flexShrink: 0,
  width: 240,
  position: 'sticky',
  top: 0,
  alignSelf: 'flex-start',
};

export default function Community() {
  const { t } = useLanguage();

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
      <Box sx={{ maxWidth: '100%', ml: 'auto', mr: 0, px: { xs: 1, sm: 2 } }}>
        <Box sx={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>


          {/* ── Feed (center) ── */}
          <Box sx={{ flex: '1 1 0', minWidth: 0 }}>
            <CreatePost />
            {POSTS.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </Box>

          {/* ── Right panel (sidebar) ── */}
          <Box sx={STICKY_PANEL}>
            <CoachingWidget />
            <StatsWidget />
          </Box>

        </Box>
      </Box>
    </MainLayout>
  );
}
