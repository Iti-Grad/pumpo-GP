import {
  AppBar, Toolbar, Box, Typography,
  IconButton, Tooltip
} from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SettingsIcon from '@mui/icons-material/Settings';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LanguageIcon from '@mui/icons-material/Language';

export default function Navbar({ mode, onToggleMode, onToggleLang }) {
  const { t, lang } = useLanguage();
  const isRTL = lang === 'ar';

  return (
    <AppBar
      position="static"
      sx={{
        direction: isRTL ? 'rtl' : 'ltr',
        backgroundColor: 'background.paper',
        borderBottom: mode === 'dark' ? '1px solid #222' : '1px solid #ddd',
        boxShadow: 'none',
        width: '100%',
        margin: 0,
        padding: 0,
        zIndex: 10,
      }}
    >
      <Toolbar sx={{ 
        justifyContent: 'space-between',
        width: '100%',
        px: 2,
        minHeight: '56px !important',
        flexDirection: isRTL ? 'row-reverse' : 'row',
      }}>
        {/* Breadcrumb */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <Typography component="span" sx={{ 
            color: mode === 'dark' ? 'text.secondary' : '#444444', 
            fontSize: 12, letterSpacing: '2px' 
          }}>
            {t('navbar.dashboard')}
          </Typography>
          <Typography component="span" sx={{ 
            color: mode === 'dark' ? 'text.secondary' : '#444444', 
            mx: 0.5 
          }}>
            /
          </Typography>
          <Typography component="span" sx={{ 
            color: 'primary.main', 
            fontSize: 12, fontWeight: 700, letterSpacing: '2px' 
          }}>
            {t('navbar.performance_view')}
          </Typography>
        </Box>

        {/* Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexDirection: isRTL ? 'row-reverse' : 'row' }}>

          {/* Dark/Light Toggle */}
          <Tooltip title={mode === 'dark' ? t('navbar.tooltips.light_mode') : t('navbar.tooltips.dark_mode')}>
            <IconButton onClick={onToggleMode} sx={{ color: mode === 'dark' ? 'text.secondary' : '#444444' }}>
              {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          {/* Language Toggle */}
          <Tooltip title={lang === 'en' ? t('navbar.tooltips.language_ar') : t('navbar.tooltips.language_en')}>
            <IconButton onClick={onToggleLang} sx={{ color: mode === 'dark' ? 'text.secondary' : '#444444' }}>
              <LanguageIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <IconButton sx={{ color: mode === 'dark' ? 'text.secondary' : '#444444' }}>
            <NotificationsNoneIcon fontSize="small" />
          </IconButton>

          {/* Settings */}
          <IconButton sx={{ color: mode === 'dark' ? 'text.secondary' : '#444444' }}>
            <SettingsIcon fontSize="small" />
          </IconButton>

          {/* User Badge */}
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              flexDirection: isRTL ? 'row-reverse' : 'row',
              border: mode === 'dark' ? '1px solid #333' : '1px solid #ccc',
              borderRadius: 1,
              px: 1.5, py: 0.5,
              ml: isRTL ? 0 : 1,
              mr: isRTL ? 1 : 0,
            }}
          >
            <Box
              sx={{
                width: 24, height: 24, borderRadius: '50%',
                backgroundColor: 'secondary.main',
                color: '#111', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontWeight: 700, fontSize: 11,
              }}
            >
              E
            </Box>
            <Typography sx={{ 
              fontSize: 11, letterSpacing: '1px',
              color: mode === 'dark' ? '#fff' : '#111',
            }}>
              ELITE_01
            </Typography>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}