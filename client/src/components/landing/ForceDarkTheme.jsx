import { ThemeProvider } from '@mui/material/styles';
import { darkTheme } from '../../theme';

export default function ForceDarkTheme({ children }) {
  return <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>;
}
