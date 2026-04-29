import { Button } from '@mui/material';
import AppleIcon from '@mui/icons-material/Apple';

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

export default function AppleButton() {
  return (
    <Button variant="outlined" startIcon={<AppleIcon />} sx={btnStyle}>
      APPLE
    </Button>
  );
}