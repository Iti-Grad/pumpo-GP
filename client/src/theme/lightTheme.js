import { createTheme } from '@mui/material/styles';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0e8049',
      dark: '#0f5935ff',
      contrastText: '#fff',
    },
    background: {
      default: '#F5F5F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#111111',
      secondary: '#111111',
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
            backgroundColor: '#EFEFEF',
            '& fieldset': { borderColor: '#CCCCCC' },
            '&:hover fieldset': { borderColor: '#0e8049' },
            '&.Mui-focused fieldset': { borderColor: '#0e8049' },
            '& input:-webkit-autofill': {
              WebkitBoxShadow: '0 0 0 1000px #EFEFEF inset',
              WebkitTextFillColor: '#111',
            },
          },
          '& input': { color: '#111' },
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

export default lightTheme;