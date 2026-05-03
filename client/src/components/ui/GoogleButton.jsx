import { Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import { useLanguage } from '../../context/LanguageContext';

export default function GoogleButton() {
  const { t } = useLanguage();

  return (
    <Button
      variant="outlined"
      startIcon={<GoogleIcon />}
      sx={{
        flex: 1,
        bgcolor: '#1A1A1A',
        border: '1px solid #2A2A2A',
        color: '#fff',
        py: 1.5,
        fontWeight: 700,
        letterSpacing: '1px',
        '&:hover': { bgcolor: '#222', borderColor: '#C6F135' },
        // Ensure consistent spacing in RTL
        '& .MuiButton-startIcon': {
          marginInlineEnd: 1,
          marginInlineStart: -0.5,
        }
      }}
    >
      GOOGLE
    </Button>
  );
}