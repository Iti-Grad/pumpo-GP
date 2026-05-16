import { Box, TextField, Button, Avatar } from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import { useTranslation } from 'react-i18next';

export default function CreatePost() {
  const { t } = useTranslation();

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 1.5,
      p: 1,
      mb: 1,
    }}>
      <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: '#111', fontWeight: 700, width: 28, height: 28, fontSize: '0.75rem' }}>U</Avatar>
        <TextField
          fullWidth
          multiline
          rows={1}
          placeholder={t('community.create_post.placeholder')}
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 1.5,
              fontSize: 12,
            }
          }}
        />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
        <Box sx={{ display: 'flex', gap: 0.3 }}>
          <Button startIcon={<ImageIcon />} size="small" sx={{ color: 'text.secondary', fontSize: 10, padding: '4px 6px' }}>{t('community.create_post.photo')}</Button>
          <Button startIcon={<EmojiEmotionsIcon />} size="small" sx={{ color: 'text.secondary', fontSize: 10, padding: '4px 6px' }}>{t('community.create_post.emoji')}</Button>
        </Box>
        <Button variant="contained" color="primary" endIcon={<SendIcon />}
          sx={{ color: '#111', fontWeight: 700, borderRadius: 1, fontSize: 10, padding: '5px 12px' }}>
          {t('community.create_post.post')}
        </Button>
      </Box>
    </Box>
  );
}