import { Avatar } from '@mui/material';
import { initials } from '../../utils/format';

export default function UserAvatar({ username, size = 44 }) {
  return <Avatar sx={{ width: size, height: size, bgcolor: '#1687FF', fontWeight: 800, border: '2px solid #4B5563' }}>{initials(username)}</Avatar>;
}
