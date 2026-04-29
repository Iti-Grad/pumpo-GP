import { Box } from '@mui/material';
import GoogleButton from './GoogleButton';
import AppleButton from './AppleButton';

export default function SocialButtons() {
  return (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <GoogleButton />
      <AppleButton />
    </Box>
  );
}