import { Box } from '@mui/material';
import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';

const SIDEBAR_WIDTH = 210;

export default function MainLayout({ children, mode, onToggleMode, lang, onToggleLang }) {
  const isRTL = lang === 'ar';

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh', 
      width: '100vw',
      overflow: 'hidden',
      margin: 0,
      padding: 0,
    }}>
      <Sidebar isRTL={isRTL} />
      <Box sx={{ 
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        marginLeft: isRTL ? SIDEBAR_WIDTH : 0,
        minWidth: 0,
        overflow: 'hidden',
        margin: 0,
        padding: 0,
      }}>
        <Navbar 
  mode={mode} 
  onToggleMode={onToggleMode}
  lang={lang}
  onToggleLang={onToggleLang}
/>
        <Box component="main" sx={{ 
          flex: 1, 
          p: 0, 
          backgroundColor: 'background.default',
        }}>
          {children}
        </Box>
       <Footer lang={lang} />
      </Box>
    </Box>
  );
}