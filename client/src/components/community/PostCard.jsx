import { Box, Avatar, Typography, IconButton, Divider } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ShareIcon from '@mui/icons-material/Share';

export default function PostCard({ post }) {
  return (
    <Box sx={{
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 1.5,
      p: 1,
      mb: 1,
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: '#111', fontWeight: 700, width: 28, height: 28, fontSize: '0.7rem' }}>
          {post.name[0]}
        </Avatar>
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: 12 }}>{post.name}</Typography>
          <Typography sx={{ fontSize: 9, color: 'text.secondary' }}>{post.time}</Typography>
        </Box>
      </Box>

      <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5, mb: 1 }}>
        {post.text}
      </Typography>

      <Divider sx={{ opacity: 0.1, my: 0.75 }} />

      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <IconButton size="small" sx={{ color: 'text.secondary', gap: 0.2, padding: '2px' }}>
          <FavoriteBorderIcon fontSize="small" />
          <Typography sx={{ fontSize: 10 }}>{post.likes}</Typography>
        </IconButton>
        <IconButton size="small" sx={{ color: 'text.secondary', gap: 0.2, padding: '2px' }}>
          <ChatBubbleOutlineIcon fontSize="small" />
          <Typography sx={{ fontSize: 10 }}>{post.comments}</Typography>
        </IconButton>
        <IconButton size="small" sx={{ color: 'text.secondary', padding: '2px' }}>
          <ShareIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}