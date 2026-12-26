import { Avatar, useTheme } from '@mui/material';
import { initials } from '../../utils/format';

function avatarColor(username = '', palette) {
  const hash = [...username].reduce((total, character) => total + character.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

export default function UserAvatar({ username, avatarUrl = '', size = 44 }) {
  const theme = useTheme();
  const palette = theme.circl.avatarPalette;
  return <Avatar src={avatarUrl || undefined} sx={{ width: size, height: size, minWidth: size, bgcolor: avatarColor(username, palette), color: 'common.white', fontSize: size * 0.34, fontWeight: 700, border: '1px solid', borderColor: 'divider' }}>{initials(username)}</Avatar>;
}
