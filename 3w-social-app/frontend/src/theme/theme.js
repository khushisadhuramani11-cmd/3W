import { createTheme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';

export function createAppTheme(mode) {
  const dark = mode === 'dark';
  const colors = dark ? {
    background: '#0B1018',
    surface: '#141C28',
    elevated: '#1B2533',
    primary: '#4F8FF7',
    border: '#263244',
    text: '#F1F5F9',
    secondaryText: '#94A3B8',
    error: '#F87171',
    success: '#34D399',
  } : {
    background: '#F5F7FA',
    surface: '#FFFFFF',
    elevated: '#EDF2F7',
    primary: '#2563EB',
    border: '#E2E8F0',
    text: '#111827',
    secondaryText: '#64748B',
    error: '#DC2626',
    success: '#15803D',
  };
  const focusRing = alpha(colors.primary, 0.36);
  const avatarPalette = ['#1D4ED8', '#6D28D9', '#0E7490', '#047857', '#BE185D', '#C2410C', '#4338CA'];

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
        light: dark ? '#82B1FF' : '#3B82F6',
        dark: dark ? '#2F6FD1' : '#1E40AF',
        contrastText: dark ? '#0B1018' : '#FFFFFF',
      },
      error: { main: colors.error, contrastText: dark ? '#0B1018' : '#FFFFFF' },
      success: { main: colors.success, contrastText: dark ? '#0B1018' : '#FFFFFF' },
      divider: colors.border,
      background: { default: colors.background, paper: colors.surface, elevated: colors.elevated },
      text: { primary: colors.text, secondary: colors.secondaryText, disabled: dark ? '#64748B' : '#94A3B8' },
      action: {
        hover: alpha(colors.primary, dark ? 0.1 : 0.06),
        selected: alpha(colors.primary, dark ? 0.16 : 0.1),
        focus: alpha(colors.primary, 0.2),
      },
    },
    shape: { borderRadius: 14 },
    spacing: 8,
    typography: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      fontWeightLight: 300,
      fontWeightRegular: 400,
      fontWeightMedium: 600,
      fontWeightBold: 700,
      h1: { fontSize: '24px', lineHeight: 1.3, fontWeight: 700 },
      h2: { fontSize: '24px', lineHeight: 1.3, fontWeight: 700 },
      h3: { fontSize: '18px', lineHeight: 1.35, fontWeight: 600 },
      h4: { fontSize: '18px', lineHeight: 1.35, fontWeight: 600 },
      h5: { fontSize: '18px', lineHeight: 1.35, fontWeight: 600 },
      h6: { fontSize: '18px', lineHeight: 1.35, fontWeight: 600 },
      body1: { fontSize: '15px', lineHeight: 1.55, fontWeight: 400 },
      body2: { fontSize: '13px', lineHeight: 1.45, fontWeight: 400 },
      caption: { fontSize: '12px', lineHeight: 1.4, fontWeight: 400 },
      brandWordmark: { fontSize: '26px', lineHeight: 1, fontWeight: 700, letterSpacing: '-0.8px' },
      pageHeading: { fontSize: '24px', lineHeight: 1.3, fontWeight: 700 },
      sectionHeading: { fontSize: '18px', lineHeight: 1.35, fontWeight: 600 },
      username: { fontSize: '15px', lineHeight: 1.3, fontWeight: 600 },
      postContent: { fontSize: '15px', lineHeight: 1.55, fontWeight: 400 },
      secondaryInfo: { fontSize: '13px', lineHeight: 1.45, fontWeight: 400 },
      timestamp: { fontSize: '12px', lineHeight: 1.35, fontWeight: 400 },
    },
    circl: {
      spacing: { xxs: 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32 },
      radius: { card: 14, button: 10, input: 10, dialog: 16, image: 10, pill: 9999 },
      focusRing,
      selection: alpha(colors.primary, 0.28),
      scrollbar: dark ? '#354256' : '#CBD5E1',
      overlay: alpha(dark ? '#0B1018' : '#111827', 0.08),
      avatarPalette,
      shadows: {
        subtle: dark ? '0 8px 24px rgba(0, 0, 0, 0.2)' : '0 8px 24px rgba(15, 23, 42, 0.06)',
        raised: dark ? '0 16px 40px rgba(0, 0, 0, 0.32)' : '0 16px 40px rgba(15, 23, 42, 0.12)',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            '--circl-focus-ring': focusRing,
            '--circl-selection': alpha(colors.primary, 0.28),
            '--circl-scrollbar': dark ? '#354256' : '#CBD5E1',
            '--circl-overlay': alpha(dark ? '#0B1018' : '#111827', 0.08),
            colorScheme: mode,
          },
          body: { backgroundColor: colors.background, color: colors.text },
          'button:focus-visible, input:focus-visible, textarea:focus-visible, [role="button"]:focus-visible': {
            outline: `3px solid ${focusRing}`,
            outlineOffset: '2px',
          },
          '::selection': { backgroundColor: alpha(colors.primary, 0.28) },
          '::-webkit-scrollbar-thumb': { backgroundColor: dark ? '#354256' : '#CBD5E1' },
        },
      },
      MuiTypography: {
        defaultProps: {
          variantMapping: {
            brandWordmark: 'span',
            pageHeading: 'h1',
            sectionHeading: 'h2',
            username: 'span',
            postContent: 'p',
            secondaryInfo: 'p',
            timestamp: 'time',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            textTransform: 'none',
            fontWeight: 600,
            '&.Mui-focusVisible': { outline: `3px solid ${focusRing}`, outlineOffset: '2px' },
            '&.MuiButton-containedPrimary:hover': { backgroundColor: dark ? '#82B1FF' : '#1E40AF' },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: colors.surface,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.border },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.secondaryText },
            '&.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(colors.primary, 0.14)}` },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: colors.primary, borderWidth: 1 },
          },
          input: { '&::placeholder': { color: colors.secondaryText, opacity: 1 } },
        },
      },
      MuiCard: { styleOverrides: { root: { backgroundImage: 'none', borderRadius: 14 } } },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { borderRadius: 14 },
          elevation1: { boxShadow: dark ? '0 8px 24px rgba(0, 0, 0, 0.2)' : '0 8px 24px rgba(15, 23, 42, 0.06)' },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: colors.surface,
            backgroundImage: 'none',
            border: `1px solid ${colors.border}`,
            borderRadius: 16,
            boxShadow: dark ? '0 16px 40px rgba(0, 0, 0, 0.32)' : '0 16px 40px rgba(15, 23, 42, 0.12)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { backgroundColor: colors.surface, backgroundImage: 'none', borderColor: colors.border },
        },
      },
      MuiChip: { styleOverrides: { root: { borderRadius: 9999 } } },
      MuiSkeleton: {
        styleOverrides: {
          root: { backgroundColor: alpha(colors.text, dark ? 0.09 : 0.07) },
          wave: { '&::after': { background: `linear-gradient(90deg, transparent, ${alpha(colors.text, dark ? 0.1 : 0.08)}, transparent)` } },
        },
      },
    },
  });
}
