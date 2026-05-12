import { Box, Typography, Container, Stack, Avatar, Paper, IconButton } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ShareIcon from '@mui/icons-material/Share';
import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

const MotionBox = motion(Box);

const fullText = "New hypertrophy plan uploaded for the team. Focus on eccentric control this week! 🦾";

// Typing Effect Hook
function useTypingEffect(text, isInView, speed = 35) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (!isInView) return;
    setDisplayed('');
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [isInView, text, speed]);

  return displayed;
}

export default function SocialFeedSection() {
  const typingRef = useRef(null);
  const isInView = useInView(typingRef, { once: true, margin: '-80px' });
  const displayedText = useTypingEffect(fullText, isInView);

  return (
    <Box sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={8} sx={{ alignItems: 'center', gap: 3 }}>

          {/* Left — Text */}
          <MotionBox
            sx={{ flex: 1 }}
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          >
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
              ].map((item, i) => (
                <MotionBox
                  key={item.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.15 }}
                  sx={{ display: 'flex', gap: 2 }}
                >
                  <Box sx={{ width: 4, height: 40, bgcolor: 'primary.main', borderRadius: 2 }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900, color: 'white' }}>{item.title}</Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</Typography>
                  </Box>
                </MotionBox>
              ))}
            </Stack>
          </MotionBox>

          {/* Right — Social Card */}
          <MotionBox
            sx={{ flex: 1, width: '100%' }}
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <Paper sx={{
              p: 0,
              bgcolor: '#111',
              borderRadius: 6,
              border: '1px solid rgba(198, 241, 53, 0.1)',
              boxShadow: '0 0 30px rgba(198, 241, 53, 0.3)',
              overflow: 'hidden',
              transition: 'border-color 0.3s, box-shadow 0.3s',
              '&:hover': {
                borderColor: 'rgba(198, 241, 53, 0.4)',
                boxShadow: '0 0 50px rgba(198, 241, 53, 0.15)',
              }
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

              <Box sx={{ p: 2 }} ref={typingRef}>
                {/* Typing Effect */}
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2, minHeight: 48 }}>
                  {displayedText}
                  {/* Blinking cursor */}
                  {displayedText.length < fullText.length && (
                    <Box
                      component="span"
                      sx={{
                        display: 'inline-block',
                        width: '2px',
                        height: '1em',
                        bgcolor: 'primary.main',
                        ml: '2px',
                        verticalAlign: 'text-bottom',
                        animation: 'blink 0.8s infinite',
                      }}
                    />
                  )}
                </Typography>

                <Stack direction="row" spacing={1}>
                  <IconButton size="small" sx={{ color: 'primary.main' }}><FavoriteIcon fontSize="small" /></IconButton>
                  <IconButton size="small" sx={{ color: 'white' }}><ChatBubbleOutlineIcon fontSize="small" /></IconButton>
                  <IconButton size="small" sx={{ color: 'white' }}><ShareIcon fontSize="small" /></IconButton>
                </Stack>
              </Box>
            </Paper>
          </MotionBox>

        </Stack>
      </Container>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </Box>
  );
}