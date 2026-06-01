import { Box, TextField, Button, Avatar } from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import BarChartIcon from '@mui/icons-material/BarChart';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import { useTranslation } from 'react-i18next';

export default function CreatePost() {
  const { t } = useTranslation();

  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1.5, mb: 1.5 }}>
      
      {/* Input row */}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', mb: 1 }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: '#111', fontWeight: 700, width: 34, height: 34, fontSize: '0.8rem', flexShrink: 0 }}>
          U
        </Avatar>
        <TextField
          fullWidth multiline rows={2}
          placeholder={t('community.create_post.placeholder')}
          variant="outlined"
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, fontSize: 13 } }}
        />
      </Box>

      {/* Actions row */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 0.25 }}>
          <Button startIcon={<ImageIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0 }}>
            {t('community.create_post.photo')}
          </Button>
          <Button startIcon={<BarChartIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0 }}>
            Stats
          </Button>
          <Button startIcon={<EmojiEmotionsIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0 }}>
            {t('community.create_post.emoji')}
          </Button>
        </Box>

        <Button
          variant="contained" color="primary"
          endIcon={<SendIcon sx={{ fontSize: '14px !important' }} />}
          sx={{ color: '#111', fontWeight: 700, borderRadius: 1, fontSize: 12, px: 2, py: 0.75 }}
        >
          {t('community.create_post.post')}
        </Button>
      </Box>
    </Box>
  );
}
