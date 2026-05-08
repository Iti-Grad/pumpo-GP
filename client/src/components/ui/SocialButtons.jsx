import { Box } from '@mui/material';
import GoogleButton from './GoogleButton';

export default function SocialButtons() {
  return (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <GoogleButton />
    </Box>
  );
}