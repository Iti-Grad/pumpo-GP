import { Box, Typography, Container, Stack, Button } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function FeatureDetail({ title, subtitle, description, image, reversed = false, accentText }) {
  return (
    <Box sx={{ py: { xs: 8, md: 15 }, bgcolor: '#0A0A0A', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', md: reversed ? 'row-reverse' : 'row' }}
          spacing={{ xs: 6, md: 12 }}
          sx={{ alignItems: "center" }}
        >
          {/* Text Content */}
          <Box sx={{ flex: 1, textAlign: { xs: 'center', md: 'left' } }}>
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3 }}>
              {subtitle}
            </Typography>
            <Typography variant="h2" sx={{
              fontWeight: 900,
              mt: 2,
              mb: 3,
              textTransform: 'uppercase',
              lineHeight: 1,
              fontSize: { xs: '2.5rem', md: '4rem' }
            }}>
              {title.split(' ').map((word, i) => (
                word === accentText ? <Box component="span" key={i} sx={{ color: 'primary.main' }}>{word} </Box> : word + ' '
              ))}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.6)', mb: 5, lineHeight: 1.8, fontSize: '1.1rem' }}>
              {description}
            </Typography>
            <Button
              variant="text"
              endIcon={<ArrowForwardIcon />}
              sx={{
                color: 'white',
                fontWeight: 900,
                p: 0,
                '&:hover': { color: 'primary.main', bgcolor: 'transparent' }
              }}
            >
              LEARN MORE ABOUT {subtitle}
            </Button>
          </Box>

          {/* Visual/Image Placeholder */}
          <Box sx={{
            flex: 1,
            width: '100%',
            height: { xs: 300, md: 500 },
            bgcolor: '#111',
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.05)',
            position: 'relative'
          }}>
            <Box
              component="img"
              src={image}
              sx={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }}
            />
            {/* Glass Overlay effect */}
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(45deg, rgba(198, 241, 53, 0.1), transparent)'
            }} />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
