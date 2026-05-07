import { Box, Typography, Container, Stack, Avatar, Paper, IconButton } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ShareIcon from '@mui/icons-material/Share';

export default function SocialFeedSection() {
  return (
    <Box sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={8} sx={{ alignItems: "center", gap: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3 }}>
              CONNECTED EXCELLENCE
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, mt: 2, mb: 4, textTransform: 'uppercase', lineHeight: 1 }}>
              SMART FEED <br /> & <Box component="span" sx={{ color: 'primary.main' }}>COMMUNITY</Box>
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 5, fontSize: '1.1rem', lineHeight: 1.8 }}>
              Experience a feed that filters for your success. Our Smart Feed intelligently manages visibility, showing you public motivation or exclusive private content from your personal coach. Share your progress with high-speed media delivery powered by Cloudinary.
            </Typography>

            <Stack spacing={2}>
              {[
                { title: 'Public Feed', desc: 'Connect with the global Pumpo athlete community.' },
                { title: 'Coaches-Only', desc: 'Exclusive access to private plans and client-only media.' }
              ].map((item) => (
                <Box key={item.title} sx={{ display: 'flex', gap: 2 }}>
                  <Box sx={{ width: 4, height: 40, bgcolor: 'primary.main', borderRadius: 2 }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900, color: 'white' }}>{item.title}</Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          </Box>

          <Box sx={{ flex: 1, width: '100%' }}>
            <Paper sx={{
              p: 0,
              bgcolor: '#111',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.05)',
              overflow: 'hidden'
            }}>
              <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', color: 'black', fontWeight: 900 }}>C</Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 800 }}>Coach Alex</Typography>
                  <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>CLIENTS ONLY</Typography>
                </Box>
              </Box>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop"
                sx={{ width: '100%', height: { xs: 250, md: 350 }, objectFit: 'cover' }}
              />
              <Box sx={{ p: 2 }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2 }}>
                  New hypertrophy plan uploaded for the team. Focus on eccentric control this week! 🦾
                </Typography>
                <Stack direction="row" spacing={1}>
                  <IconButton size="small" sx={{ color: 'primary.main' }}><FavoriteIcon fontSize="small" /></IconButton>
                  <IconButton size="small" sx={{ color: 'white' }}><ChatBubbleOutlineIcon fontSize="small" /></IconButton>
                  <IconButton size="small" sx={{ color: 'white' }}><ShareIcon fontSize="small" /></IconButton>
                </Stack>
              </Box>
            </Paper>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
