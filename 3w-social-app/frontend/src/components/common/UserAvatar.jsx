import { Avatar } from '@mui/material';
import { initials } from '../../utils/format';

const palette = ['#1687FF', '#7C3AED', '#0891B2', '#059669', '#DB2777', '#EA580C', '#4F46E5'];

function avatarColor(username = '') {
  const hash = [...username].reduce((total, character) => total + character.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

export default function UserAvatar({ username, avatarUrl = '', size = 44 }) {
  return <Avatar src={avatarUrl || undefined} sx={{ width: size, height: size, minWidth: size, bgcolor: avatarColor(username), color: '#FFFFFF', fontSize: size * 0.34, fontWeight: 900, border: '1px solid rgba(148,163,184,.28)' }}>{initials(username)}</Avatar>;
}
