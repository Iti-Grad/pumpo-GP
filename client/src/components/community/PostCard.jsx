import { useState } from 'react';
import { Box, Avatar, Typography, IconButton, Divider, Chip, Menu, MenuItem } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ShareIcon from '@mui/icons-material/Share';
import VerifiedIcon from '@mui/icons-material/Verified';
import LockIcon from '@mui/icons-material/Lock';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import { useCommunityActions } from '../../store/community/communitySelectors';
import { useUser } from '../../store/auth/authSelectors';
import ConnectionButton from './ConnectionButton';
import CommentSection from './CommentSection';
import toast from 'react-hot-toast';

export default function PostCard({ post }) {
  const theme = useTheme();
  const { t } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  const [showComments, setShowComments] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const currentUser = useUser();
  const { toggleLike, deletePost } = useCommunityActions();

  const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n);
  const proBg = getLimeAlpha(isDark, 0.12);
  const proColor = isDark ? '#4caf82' : '#1b6b3a';

  const isOwner = post.author?._id?.toString() === currentUser?._id?.toString();

  const handleDelete = async () => {
    setMenuAnchor(null);
    const loading = toast.loading(t('community.posts.toast_deleting'));
    try {
      await deletePost(post._id);
      toast.success(t('community.posts.toast_deleted'), { id: loading });
    } catch {
      toast.error(t('community.posts.toast_delete_failed'), { id: loading });
    }
  };

  return (
    <Box
      sx={{
        ...getGlowStripe(isDark),
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: 1.5,
        mb: 1.5,
        overflow: 'hidden',
      }}
    >
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Avatar
          src={post.author?.avatar || undefined}
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, width: 36, height: 36, fontSize: '0.8rem' }}
        >
          {post.author?.fullName?.[0] || '?'}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 700, fontSize: 13 }}>
              {post.author?.fullName || 'Unknown'}
            </Typography>
            {post.visibility === 'private' && (
              <LockIcon sx={{ fontSize: 11, color: 'warning.main' }} />
            )}
            <ConnectionButton targetUserId={post.author?._id} targetUserRole={post.author?.role} />
          </Box>
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>
            {post.createdAtReadable}
          </Typography>
        </Box>

        {isOwner && (
          <>
            <IconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)} sx={{ color: 'text.secondary' }}>
              <MoreHorizIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
              <MenuItem onClick={handleDelete} sx={{ color: 'error.main', fontSize: 13, gap: 1 }}>
                <DeleteOutlineIcon sx={{ fontSize: 16 }} /> {t('community.posts.delete')}
              </MenuItem>
            </Menu>
          </>
        )}
      </Box>

      {/* ── Body ── */}
      <Typography sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.6, mb: 1.25 }}>
        {post.content}
      </Typography>

      {post.imageUrl && (
        <Box sx={{ width: '100%', borderRadius: 1.5, overflow: 'hidden', mb: 1.25 }}>
          <img
            src={post.imageUrl}
            alt="post"
            style={{ width: '100%', maxHeight: 320, objectFit: 'cover', display: 'block' }}
          />
        </Box>
      )}

      <Divider sx={{ opacity: 0.12, mb: 1 }} />

      {/* ── Footer ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <IconButton
          size="small"
          onClick={() => toggleLike(post._id)}
          sx={{ color: post.isLiked ? 'error.main' : 'text.secondary', gap: 0.5, px: 0.5 }}
        >
          {post.isLiked
            ? <FavoriteIcon sx={{ fontSize: 16 }} />
            : <FavoriteBorderIcon sx={{ fontSize: 16 }} />}
          <Typography sx={{ fontSize: 11 }}>{fmt(post.likesCount)}</Typography>
        </IconButton>

        <IconButton
          size="small"
          onClick={() => setShowComments((v) => !v)}
          sx={{ color: showComments ? 'primary.main' : 'text.secondary', gap: 0.5, px: 0.5 }}
        >
          <ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />
          <Typography sx={{ fontSize: 11 }}>{post.commentsCount}</Typography>
        </IconButton>

        <IconButton size="small" sx={{ color: 'text.secondary', px: 0.5, gap: 0.5 }}>
          <ShareIcon sx={{ fontSize: 16 }} />
        </IconButton>

        {post.author?.isPro && (
          <Chip
            icon={<VerifiedIcon sx={{ fontSize: '13px !important', color: `${proColor} !important` }} />}
            label={t('community.posts_feed.pro_badge')}
            size="small"
            sx={{
              marginInlineStart: 'auto',
              bgcolor: proBg,
              color: proColor,
              fontSize: 9,
              fontWeight: 700,
              height: 22,
              borderRadius: '20px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(76,175,130,0.25)' : 'rgba(27,107,58,0.2)',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        )}
      </Box>

      {/* ── Inline comments ── */}
      {showComments && <CommentSection postId={post._id} />}
    </Box>
  );
}
