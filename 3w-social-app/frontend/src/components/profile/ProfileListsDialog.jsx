import { Box, Dialog, DialogTitle, DialogContent, List, ListItemButton, ListItemAvatar, ListItemText, IconButton, Typography, Button, useMediaQuery } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import UserAvatar from '../common/UserAvatar';

export default function ProfileListsDialog({ open, onClose, userId, type }) {
  const navigate = useNavigate();
  const mobile = useMediaQuery('(max-width:600px)');
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['profile-list', userId, type],
    queryFn: () => api.get(`/users/${userId}/${type}`).then((response) => response.data.data),
    enabled: open && Boolean(userId),
  });

  const openProfile = (id) => { onClose(); navigate(`/profile/${id}`); };

  const title = type === 'followers' ? 'Followers' : 'Following';
  const emptyMessage = type === 'followers' ? 'No followers yet.' : 'Not following anyone yet.';

  return <Dialog open={open} onClose={onClose} fullScreen={mobile} fullWidth maxWidth="xs">
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>{title}{Number.isFinite(data?.count) && ` · ${data.count}`}<IconButton aria-label={`Close ${title.toLowerCase()} list`} onClick={onClose}><Close/></IconButton></DialogTitle>
    <DialogContent>
      {isLoading ? <Typography color="text.secondary" sx={{ py: '18px', textAlign: 'center' }}>Loading {title.toLowerCase()}…</Typography> : isError ? <Box sx={{ py: '18px', textAlign: 'center' }}><Typography color="error">Couldn’t load this list.</Typography><Button onClick={() => refetch()} sx={{ mt: '8px' }}>Retry</Button></Box> : data?.users?.length ? <List disablePadding>{data.users.map((item) => <ListItemButton key={item._id} onClick={() => openProfile(item._id)} sx={{ borderRadius: '10px' }}><ListItemAvatar><UserAvatar username={item.username} avatarUrl={item.avatarUrl} size={40}/></ListItemAvatar><ListItemText primary={item.username}/></ListItemButton>)}</List> : <Typography color="text.secondary" sx={{ py: '28px', textAlign: 'center' }}>{emptyMessage}</Typography>}
    </DialogContent>
  </Dialog>;
}
