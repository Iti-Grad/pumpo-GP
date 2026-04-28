import { Box, Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import AppleIcon from '@mui/icons-material/Apple';

const socialBtnStyle = {
  flex: 1,
  bgcolor: '#1A1A1A',
  border: '1px solid #2A2A2A',
  color: '#fff',
  py: 1.5,
  fontWeight: 700,
  letterSpacing: '1px',
  '&:hover': { bgcolor: '#222', borderColor: '#C6F135' },
};

export default function SocialButtons() {
  return (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Button variant="outlined" startIcon={<GoogleIcon />} sx={socialBtnStyle}>
        GOOGLE
      </Button>
      <Button variant="outlined" startIcon={<AppleIcon />} sx={socialBtnStyle}>
        APPLE
      </Button>
    </Box>
  );
}