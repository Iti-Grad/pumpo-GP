import { Box, TextField, Button, Avatar } from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import BarChartIcon from '@mui/icons-material/BarChart';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe } from '../../theme/glowStripe';

export default function CreatePost() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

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
          <Button startIcon={<ImageIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0, gap: 1 }}>
            {t('community.create_post.photo')}
          </Button>
          <Button startIcon={<BarChartIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0, gap: 1 }}>
            {t('community.create_post.stats')}
          </Button>
          <Button startIcon={<EmojiEmotionsIcon sx={{ fontSize: '15px !important' }} />} size="small" sx={{ color: 'text.secondary', fontSize: 11, px: 0.75, minWidth: 0, gap: 1 }}>
            {t('community.create_post.emoji')}
          </Button>
        </Box>

        <Button
          variant="contained"
          color="primary"
          endIcon={<SendIcon sx={{ fontSize: '14px !important', transform: isRTL ? 'scaleX(-1)' : 'none' }} />}
          sx={{ color: 'primary.contrastText', fontWeight: 700, borderRadius: 1, fontSize: 12, px: 2, py: 0.75, gap: 2 }}
        >
          {t('community.create_post.post')}
        </Button>
      </Box>
    </Box>
  );
}
