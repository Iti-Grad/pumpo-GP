import { createTheme } from '@mui/material/styles';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#03941bff',
      dark: '#17880fff',
      contrastText: '#000',
    },
    background: {
      default: '#F5F5F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#111111',
      secondary: '#555555',
    },
  },
  typography: {
    fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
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
            '&:hover fieldset': { borderColor: '#17880fff' },
            '&.Mui-focused fieldset': { borderColor: '#17880fff' },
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
      styleOverrides: {
        root: {
          textTransform: 'uppercase',
          fontWeight: 800,
          letterSpacing: '2px',
          fontSize: '0.9rem',
          padding: '14px',
        },
      },
    },
  },
});

export default lightTheme;