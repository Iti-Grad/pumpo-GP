import { Box } from '@mui/material';
import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';

const SIDEBAR_WIDTH = 210;

export default function MainLayout({ children }) {
  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh', 
      width: '100vw',
      overflow: 'hidden',
      margin: 0,
      padding: 0,
    }}>
      <Sidebar />
      <Box sx={{ 
        marginLeft: `${SIDEBAR_WIDTH}px`,
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        width: `calc(100vw - ${SIDEBAR_WIDTH}px)`,
        minWidth: 0,
        overflow: 'hidden',
        margin: 0,
        padding: 0,
      }}>
        <Navbar />
        <Box component="main" sx={{ 
          flex: 1, 
          p: 0, 
          backgroundColor: 'background.default',
        }}>
          {children}
        </Box>
        <Footer />
      </Box>
    </Box>
  );
}