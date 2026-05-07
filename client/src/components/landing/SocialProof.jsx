import { Box, Typography, Stack, Container } from '@mui/material';

export default function SocialProof() {
  const brands = ['IRONPULSE', 'TITANFIT', 'COREBASE', 'LEVELUP', 'PUREPOWER'];

  return (
    <Box sx={{ py: 6, borderBottom: '1px solid rgba(255,255,255,0.05)', bgcolor: '#0A0A0A' }}>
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
        <Stack
          direction="row"
          spacing={{ xs: 4, md: 10 }}
          sx={{
            alignItems: "center",
            justifyContent: "center",
            flexWrap: 'wrap',
            opacity: 0.4,
            filter: 'grayscale(100%)'
          }}
        >
          {brands.map((name) => (
            <Typography
              key={name}
              variant="h5"
              sx={{
                fontWeight: 900,
                fontStyle: 'italic',
                color: 'white',
                letterSpacing: 1
              }}
            >
              {name}
            </Typography>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
