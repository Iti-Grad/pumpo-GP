import { Box, Typography, Button, Container } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import CoachCard from '../coach/CoachCard';
import { coaches } from '../../data/coaches';

export default function CoachesSection() {
  const navigate = useNavigate();
  const featured = coaches.slice(0, 3);

  return (
    <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: '#0A0A0A' }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 3,
            mb: 6,
          }}
        >
          <Box>
            <Typography
              sx={{
                color: '#C8F135',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                mb: 1.5,
              }}
            >
              Expert Coaches
            </Typography>
            <Typography
              variant="h2"
              sx={{
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: { xs: '28px', md: '40px' },
                lineHeight: 1.1,
                maxWidth: 480,
              }}
            >
              Train with the{' '}
              <Box component="span" sx={{ color: '#C8F135' }}>
                best in the game
              </Box>
            </Typography>
          </Box>
          <Button
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/coaches')}
            sx={{
              color: '#C8F135',
              border: '1px solid rgba(200, 241, 53, 0.3)',
              borderRadius: '10px',
              px: 3,
              py: 1.25,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '14px',
              whiteSpace: 'nowrap',
              '&:hover': {
                border: '1px solid #C8F135',
                bgcolor: 'rgba(200, 241, 53, 0.05)',
              },
            }}
          >
            View all coaches
          </Button>
        </Box>

        {/* Cards Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
            gap: 3,
          }}
        >
          {featured.map((coach) => (
            <CoachCard key={coach.id} coach={coach} />
          ))}
        </Box>
      </Container>
    </Box>
  );
}
