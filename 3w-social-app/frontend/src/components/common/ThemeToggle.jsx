import { IconButton, Tooltip } from '@mui/material';
import { DarkModeOutlined, LightModeOutlined } from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';

export default function ThemeToggle() {
  const { mode, toggle } = useThemeMode();
  return <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}><IconButton aria-label="Toggle theme" onClick={toggle}>{mode === 'dark' ? <DarkModeOutlined /> : <LightModeOutlined />}</IconButton></Tooltip>;
}
