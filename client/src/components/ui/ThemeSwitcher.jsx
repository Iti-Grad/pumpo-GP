import { Box, ButtonBase, Typography } from '@mui/material';
import { WbSunny, DarkMode } from "@mui/icons-material";
import { useThemeMode } from '../../context/ThemeContext';

export default function ThemeSwitcher() {
    const { mode, toggleTheme } = useThemeMode();

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 16,
                right: 90,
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
            }}
        >
            <ButtonBase
                onClick={toggleTheme}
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
                {mode === 'dark' ? (
                    <WbSunny sx={{ fontSize: '1rem', color: '#C6F135' }} />
                ) : (
                    <DarkMode sx={{ fontSize: '1rem', color: '#f9f8f8ff' }} />
                )}
                <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', color: mode === 'light' ? '#f8f4f4ff' : '#fff' }}>
                    {mode === 'dark' ? 'LIGHT' : 'DARK'}
                </Typography>
            </ButtonBase>
        </Box>
    );
}