import { Box, Typography, ButtonBase } from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';
import { useLanguage } from '../../context/LanguageContext';
import { useThemeMode } from '../../context/ThemeContext';

export default function LanguageSwitcher() {
    const { lang, setLang } = useLanguage();
    const { mode } = useThemeMode();
    const isEnglish = lang.toLowerCase().startsWith('en');

    const toggleLanguage = () => {
        setLang(isEnglish ? 'ar' : 'en');
    };

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 16,
                right: 16,
                zIndex: 1100,
                display: 'flex',
                alignItems: 'center',
                p: '2px',
                bgcolor: mode === 'light' ? 'rgba(14, 128, 73, 1)' : 'rgba(26, 26, 26, 0.7)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '100px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                transition: 'all 0.2s ease',
                '&:hover': {
                    bgcolor: 'rgba(35, 35, 35, 0.9)',
                    borderColor: 'rgba(198, 241, 53, 0.4)',
                },
                '[dir="rtl"] &': {
                    right: 16,
                    left: 'auto',
                }
            }}
        >
            <ButtonBase
                onClick={toggleLanguage}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.8,
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '100px',
                    color: '#fff',
                }}
            >
                <LanguageIcon sx={{ fontSize: '1rem', color: mode === 'light' ? '#faf8f8ff' : '#C6F135' }} />
                <Typography
                    sx={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        letterSpacing: '0.5px',
                        textTransform: 'uppercase',
                        color: mode === 'light' ? '#f7f5f5ff' : '#fff',
                    }}
                >
                    {isEnglish ? 'AR' : 'EN'}
                </Typography>
            </ButtonBase>
        </Box>
    );
}