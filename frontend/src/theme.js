/** Colours and shapes, inspired by TaskPlanet: bright blue with orange accents. */
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#1565d8' },
    secondary: { main: '#f26522' },
    background: { default: '#eef2f8', paper: '#ffffff' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Poppins, "Segoe UI", Roboto, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999 } },
    },
    MuiCard: {
      styleOverrides: { root: { boxShadow: '0 1px 6px rgba(20, 40, 80, 0.08)' } },
    },
  },
});
