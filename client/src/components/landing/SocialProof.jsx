import { Box, Typography, Container } from '@mui/material';
import { motion } from 'framer-motion';

const brands = ['PUMPO', 'TITANFIT', 'COREBASE', 'LEVELUP', 'PUREPOWER', 'PUMPO', 'FITBOSS', 'PUMPO', 'LEVELUP', 'PUREPOWER'];


export default function SocialProof() {
  return (
    <Box sx={{ py: 6, borderBottom: '1px solid rgba(255,255,255,0.05)', bgcolor: '#0A0A0A', overflow: 'hidden' }}>
      <Container maxWidth="lg">
        <Typography
          variant="caption"
          align="center"
          sx={{
            display: 'block',
            mb: 4,
            color: 'rgba(255,255,255,0.3)',
            letterSpacing: 3,
            fontWeight: 700,
            textTransform: 'uppercase'
          }}
        >
          TRUSTED BY ATHLETES FROM ELITE GYMS WORLDWIDE
        </Typography>
      </Container>

      {/* Marquee wrapper — overflow hidden */}
      <Box sx={{ overflow: 'hidden', position: 'relative' }}>

        {/* Fade edges */}
        <Box sx={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 120, zIndex: 2,
          background: 'linear-gradient(to right, #0A0A0A, transparent)',
          pointerEvents: 'none'
        }} />
        <Box sx={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: 120, zIndex: 2,
          background: 'linear-gradient(to left, #0A0A0A, transparent)',
          pointerEvents: 'none'
        }} />

        {/* ticker */}
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          style={{ display: 'flex', gap: '80px', width: 'max-content' }}
        >
          {brands.map((name, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '80px',
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 900,
                  fontStyle: 'italic',
                  color: 'rgba(255,255,255,0.25)',
                  letterSpacing: 2,
                  whiteSpace: 'nowrap',
                  transition: 'color 0.3s',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                {name}
              </Typography>

              {/* star between brands */}
              <Typography sx={{ color: 'primary.main', fontSize: '0.6rem', opacity: 0.5 }}>★</Typography>
            </Box>
          ))}
        </motion.div>

      </Box>
    </Box>
  );
}