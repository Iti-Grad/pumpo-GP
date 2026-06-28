import { useEffect } from 'react';
import { Box, CircularProgress, Button, Typography } from '@mui/material';
import MainLayout from '../../components/layout/MainLayout';
import CreatePost from '../../components/community/CreatePost';
import PostCard from '../../components/community/PostCard';
import CoachingWidget from '../../components/community/CoachingWidget';
import StatsWidget from '../../components/community/StatsWidget';
import { usePosts, useFeedPage, useFeedTotalPages, useLoadingFeed, useCommunityActions } from '../../store/community/communitySelectors';
import { useConnectionActions } from '../../store/connections/connectionSelectors';
import { useLanguage } from '../../context/LanguageContext';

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
  const posts = usePosts();
  const page = useFeedPage();
  const totalPages = useFeedTotalPages();
  const loadingFeed = useLoadingFeed();
  const { fetchPosts } = useCommunityActions();
  const { fetchAll } = useConnectionActions();

  useEffect(() => {
    fetchPosts(true);
    fetchAll();
  }, []);

  return (
    <MainLayout>
      <Box sx={{ maxWidth: '100%', ml: { xs: 'auto', lg: 0 }, mr: 0, px: { xs: 1, sm: 2 } }}>
        <Box sx={{ display: 'flex', gap: { xs: 2, lg: 10 }, alignItems: 'flex-start' }}>

          {/* ── Feed (center) ── */}
          <Box sx={{ flex: '1 1 0', minWidth: 0 }}>
            <CreatePost />

            {loadingFeed && posts.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress size={32} />
              </Box>
            ) : posts.length === 0 ? (
              <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 6, fontSize: 13 }}>
                {t('community.feed.empty')}
              </Typography>
            ) : (
              <>
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}

                {page < totalPages && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', pb: 3 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      disabled={loadingFeed}
                      onClick={() => fetchPosts(false)}
                      sx={{ fontSize: 12 }}
                    >
                      {loadingFeed ? <CircularProgress size={14} /> : t('community.feed.load_more')}
                    </Button>
                  </Box>
                )}
              </>
            )}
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
