import { useState, useRef } from 'react';
import { Box, TextField, Button, Avatar, IconButton, Tooltip, CircularProgress } from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import BarChartIcon from '@mui/icons-material/BarChart';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import LockIcon from '@mui/icons-material/Lock';
import PublicIcon from '@mui/icons-material/Public';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe } from '../../theme/glowStripe';
import { useCreating, useCommunityActions } from '../../store/community/communitySelectors';
import { useUser } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';

export default function CreatePost() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const currentUser = useUser();
  const creating = useCreating();
  const { createPost } = useCommunityActions();

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    e.target.value = '';
  };

  const clearImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    const loading = toast.loading('Posting…');
    try {
      await createPost(content.trim(), visibility, imageFile || null);
      toast.success('Posted!', { id: loading });
      setContent('');
      clearImage();
      setVisibility('public');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to post', { id: loading });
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
      }}
    >
      {/* Input row */}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', mb: 1 }}>
        <Avatar
          src={currentUser?.avatar || undefined}
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontWeight: 700,
            width: 34,
            height: 34,
            fontSize: '0.8rem',
            flexShrink: 0,
          }}
        >
          {currentUser?.fullName?.[0] || 'U'}
        </Avatar>
        <TextField
          fullWidth multiline rows={2}
          placeholder={t('community.create_post.placeholder')}
          variant="outlined"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, fontSize: 13 } }}
        />
      </Box>

      {/* Image preview */}
      {imagePreview && (
        <Box sx={{ position: 'relative', mb: 1, display: 'inline-block' }}>
          <img
            src={imagePreview}
            alt="preview"
            style={{ maxHeight: 160, maxWidth: '100%', display: 'block', borderRadius: 6 }}
          />
          <IconButton
            size="small"
            onClick={clearImage}
            sx={{
              position: 'absolute', top: 4, right: 4,
              bgcolor: 'rgba(0,0,0,0.55)', color: '#fff',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
              width: 22, height: 22,
            }}
          >
            <CloseIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Box>
      )}

      {/* Actions row */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 0.25, alignItems: 'center' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageSelect}
          />
          <Button
            startIcon={<ImageIcon sx={{ fontSize: '15px !important' }} />}
            size="small"
            onClick={() => fileInputRef.current?.click()}
            sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0, gap: 1 }}
          >
            {t('community.create_post.photo')}
          </Button>
          <Button startIcon={<BarChartIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0, gap: 1 }}>
            {t('community.create_post.stats')}
          </Button>
          <Button startIcon={<EmojiEmotionsIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0, gap: 1 }}>
            {t('community.create_post.emoji')}
          </Button>

          {/* Visibility toggle */}
          <Tooltip title={visibility === 'public' ? 'Public — click to make private' : 'Private — click to make public'}>
            <IconButton
              size="small"
              onClick={() => setVisibility((v) => (v === 'public' ? 'private' : 'public'))}
              sx={{ color: visibility === 'private' ? 'warning.main' : 'text.disabled', ml: 0.5 }}
            >
              {visibility === 'private'
                ? <LockIcon sx={{ fontSize: 15 }} />
                : <PublicIcon sx={{ fontSize: 15 }} />}
            </IconButton>
          </Tooltip>
        </Box>

        <Button
          variant="contained"
          color="primary"
          disabled={!content.trim() || creating}
          endIcon={creating
            ? <CircularProgress size={12} color="inherit" />
            : <SendIcon sx={{ fontSize: '14px !important', transform: isRTL ? 'scaleX(-1)' : 'none' }} />}
          onClick={handleSubmit}
          sx={{ color: 'primary.contrastText', fontWeight: 700, borderRadius: 1, fontSize: 12, px: 1, py: 0.75, gap: 1 }}
        >
          {t('community.create_post.post')}
        </Button>
      </Box>
    </Box>
  );
}
