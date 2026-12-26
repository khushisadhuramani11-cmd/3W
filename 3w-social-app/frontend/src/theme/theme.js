import { createTheme } from '@mui/material/styles';

export function createAppTheme(mode) {
  const dark = mode === 'dark';
  return createTheme({
    palette: {
      mode,
      primary: { main: '#1687FF' },
      error: { main: '#EF4444' },
      success: { main: '#22C55E' },
      divider: dark ? '#303747' : '#E2E8F0',
      background: dark ? { default: '#0D1220', paper: '#101624' } : { default: '#F4F7FB', paper: '#FFFFFF' },
      text: dark ? { primary: '#F1F5F9', secondary: '#9CA3AF', disabled: '#788394' } : { primary: '#172033', secondary: '#64748B', disabled: '#94A3B8' },
    },
    shape: { borderRadius: 8 },
    typography: { fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, sans-serif' },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 800 } } },
      MuiDialog: { styleOverrides: { paper: { backgroundImage: 'none', borderRadius: '16px' } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundImage: 'none' } } },
      MuiCard: { styleOverrides: { root: { backgroundImage: 'none' } } },
    },
  });
}
