import { useMemo, useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';
import MainLayout from './layouts/MainLayout';
import { useLanguage } from './context/LanguageContext';

const ltrCache = createCache({ key: 'css' });
const rtlCache = createCache({ key: 'cssrtl', stylisPlugins: [prefixer, rtlPlugin] });

function App() {
  const { lang, setLang } = useLanguage();
  const [mode, setMode] = useState('dark');

  const theme = useMemo(() => createTheme({
    direction: lang === 'ar' ? 'rtl' : 'ltr',
    palette: {
      mode,
    primary: { main: mode === 'dark' ? '#C8FF00' : '#2e7d32' },
      secondary: { main: '#00BFFF' },
      background: {
        default: mode === 'dark' ? '#0d0d0d' : '#f5f5f5',
        paper: mode === 'dark' ? '#111111' : '#ffffff',
      },
      text: {
  primary: mode === 'dark' ? '#ffffff' : '#1a1a1a',
  secondary: mode === 'dark' ? '#888888' : '#444444',
},
    },
    typography: { fontFamily: 'Rajdhani, sans-serif' },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 0, letterSpacing: '2px', fontWeight: 700 },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { margin: 0, padding: 0 },
        },
      },
    },
  }), [mode, lang]);

  return (
    <CacheProvider value={lang === 'ar' ? rtlCache : ltrCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <MainLayout
          mode={mode}
          onToggleMode={() => setMode(prev => prev === 'dark' ? 'light' : 'dark')}
          lang={lang}
          onToggleLang={() => setLang(lang === 'en' ? 'ar' : 'en')}
        >
          
        </MainLayout>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;