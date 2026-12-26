import { createTheme } from '@mui/material/styles';

export function createAppTheme(mode) {
  const dark = mode === 'dark';
  return createTheme({
    palette: {
      mode,
      primary: { main: '#1687FF' },
      error: { main: '#EF4444' },
      success: { main: '#22C55E' },
      background: dark ? { default: '#0D1220', paper: '#101624' } : { default: '#F4F7FB', paper: '#FFFFFF' },
      text: dark ? { primary: '#F1F5F9', secondary: '#9CA3AF' } : { primary: '#172033', secondary: '#64748B' },
    },
    shape: { borderRadius: 18 },
    typography: { fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, sans-serif' },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 12, fontWeight: 700 } } },
      MuiDialog: { styleOverrides: { paper: { backgroundImage: 'none' } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundImage: 'none' } } },
    },
  });
}
