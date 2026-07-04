import { Box, useMediaQuery, useTheme } from '@mui/material';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import { useLanguage } from '../../context/LanguageContext';
import { useThemeMode } from '../../context/ThemeContext';
import { useState, useEffect } from 'react';
import { useUser, useToken } from '../../store/auth/authSelectors';
import useNotificationStore from '../../store/coach/notifications/notificationStore';

export default function MainLayout({ children, role }) {
  const { isRTL, lang, setLang } = useLanguage();
  const { mode, toggleTheme } = useThemeMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(!isMobile);
  const user = useUser();
  const token = useToken();

  const connectSocket = useNotificationStore((state) => state.connectSocket);
  const disconnectSocket = useNotificationStore((state) => state.disconnectSocket);
  const fetchNotifications = useNotificationStore((state) => state.fetchNotifications);
  const clearNotifications = useNotificationStore((state) => state.clearNotifications);

  useEffect(() => {
    if (user && token) {
      connectSocket(token);
      fetchNotifications();
    } else {
      clearNotifications();
    }
    return () => {
      disconnectSocket();
    };
  }, [user, token, connectSocket, disconnectSocket, fetchNotifications, clearNotifications]);

  const activeRole = role || (user?.role === 'Customer' ? 'customer' : 'coach');

  const handleToggleLang = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  return (
    <Box
      dir={isRTL ? 'rtl' : 'ltr'}
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
        direction: isRTL ? 'rtl' : 'ltr',
      }}
    >
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isMobile={isMobile}
        role={activeRole}
      />

      <Box sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
      }}>
        <Navbar
          mode={mode}
          onToggleMode={toggleTheme}
          lang={lang}
          onToggleLang={handleToggleLang}
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, sm: 3, md: 4 },
            overflowX: 'hidden',
            overflowY: 'auto',
            bgcolor: 'background.default',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </Box>

        <Footer />
      </Box>

    </Box>
  );
}