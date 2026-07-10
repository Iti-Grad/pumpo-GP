import { Button } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import { useLanguage } from '../../context/LanguageContext';
import { API_BASE_URL } from '../../services/api';

export default function GoogleButton() {
  const { t } = useLanguage();

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  };

  return (
    <Button
      variant="outlined"
      startIcon={<GoogleIcon />}
      onClick={handleGoogleLogin}
      sx={{
        flex: 1,
        bgcolor: '#1A1A1A',
        border: '1px solid #2A2A2A',
        color: '#fff',
        py: 1.5,
        fontWeight: 700,
        letterSpacing: '1px',
        '&:hover': { bgcolor: '#222', borderColor: '#C6F135' },
        '& .MuiButton-startIcon': {
          marginInlineEnd: 1,
          marginInlineStart: -0.5,
        }
      }}
    >
      {t('buttons.google')}
    </Button>
  );
}