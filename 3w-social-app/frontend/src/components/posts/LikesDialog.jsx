import { Dialog, DialogTitle, DialogContent, List, ListItem, ListItemAvatar, ListItemText, Typography, IconButton } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import UserAvatar from '../common/UserAvatar';

export default function LikesDialog({ open, onClose, postId }) {
  const { data, isLoading } = useQuery({ queryKey: ['likes', postId], queryFn: () => api.get(`/posts/${postId}/likes`).then((r) => r.data.data), enabled: open && !!postId });
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs"><DialogTitle display="flex" alignItems="center" justifyContent="space-between">Liked by <IconButton aria-label="Close likes" onClick={onClose}><Close /></IconButton></DialogTitle><DialogContent><List>{isLoading ? <Typography color="text.secondary">Loading…</Typography> : data?.likes?.length ? data.likes.map((like) => <ListItem key={like.userId}><ListItemAvatar><UserAvatar username={like.username} size={36}/></ListItemAvatar><ListItemText primary={like.username}/></ListItem>) : <Typography color="text.secondary">No likes yet</Typography>}</List></DialogContent></Dialog>;
}
