import { Dialog, DialogTitle, DialogContent, List, ListItemButton, ListItemAvatar, ListItemText, IconButton, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import UserAvatar from '../common/UserAvatar';

export default function ProfileListsDialog({ open, onClose, userId, type }) {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['profile-list', userId, type],
    queryFn: () => api.get(`/users/${userId}/${type}`).then((response) => response.data.data),
    enabled: open && Boolean(userId),
  });

  const openProfile = (id) => { onClose(); navigate(`/profile/${id}`); };

  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs"><DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>{type === 'followers' ? 'Followers' : 'Following'}<IconButton aria-label="Close" onClick={onClose}><Close/></IconButton></DialogTitle><DialogContent><List>{isLoading ? <Typography color="text.secondary">Loading…</Typography> : data?.users?.length ? data.users.map((item) => <ListItemButton key={item._id} onClick={() => openProfile(item._id)}><ListItemAvatar><UserAvatar username={item.username} avatarUrl={item.avatarUrl} size={40}/></ListItemAvatar><ListItemText primary={item.username}/></ListItemButton>) : <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>No users found</Typography>}</List></DialogContent></Dialog>;
}
