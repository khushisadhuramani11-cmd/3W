import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { createAppTheme } from '../theme/theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('3w_theme') || 'dark');
  const theme = useMemo(() => createAppTheme(mode), [mode]);
  useEffect(() => {
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', theme.palette.background.default);
  }, [theme]);
  const toggle = () => setMode((current) => {
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('3w_theme', next);
    return next;
  });
  return <ThemeContext.Provider value={{ mode, toggle }}>
    <MuiThemeProvider theme={theme}><CssBaseline />{children}</MuiThemeProvider>
  </ThemeContext.Provider>;
}

export function useThemeMode() { return useContext(ThemeContext); }
