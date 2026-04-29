import { Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';

const btnStyle = {
  flex: 1,
  bgcolor: '#1A1A1A',
  border: '1px solid #2A2A2A',
  color: '#fff',
  py: 1.5,
  fontWeight: 700,
  letterSpacing: '1px',
  '&:hover': { bgcolor: '#222', borderColor: '#C6F135' },
};

export default function GoogleButton() {
  return (
    <Button variant="outlined" startIcon={<GoogleIcon />} sx={btnStyle}>
      GOOGLE
    </Button>
  );
}