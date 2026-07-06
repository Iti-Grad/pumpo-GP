import { createTheme } from '@mui/material/styles';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#C6F135',
      dark: '#C6F135',
      contrastText: '#000',
    },
    background: {
      default: '#0A0A0A',
      paper: '#111111',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#888888',
    },
  },
  typography: {
    fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.5px' },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#1A1A1A',
            '& fieldset': { borderColor: '#2A2A2A' },
            '&:hover fieldset': { borderColor: '#C6F135' },
            '&.Mui-focused fieldset': { borderColor: '#C6F135' },
            '& input:-webkit-autofill': {
              WebkitBoxShadow: '0 0 0 1000px #1A1A1A inset',
              WebkitTextFillColor: '#fff',
            },
          },
          '& input': { color: '#fff' },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'uppercase',
          fontWeight: 800,
          letterSpacing: '2px',
          fontSize: '0.9rem',
          padding: '14px',
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
      },
    },
  },
});

export default darkTheme;