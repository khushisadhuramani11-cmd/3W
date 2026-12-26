import { Dialog, DialogTitle, DialogContent, List, ListItem, ListItemAvatar, ListItemText, Typography, IconButton, Button, CircularProgress, Box, useMediaQuery } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import UserAvatar from '../common/UserAvatar';

export default function LikesDialog({ open, onClose, postId }) {
  const mobile = useMediaQuery('(max-width:600px)');
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['likes', postId], queryFn: () => api.get(`/posts/${postId}/likes`).then((r) => r.data.data), enabled: open && !!postId });
  return <Dialog open={open} onClose={onClose} fullScreen={mobile} fullWidth maxWidth="xs" aria-labelledby="likes-dialog-title" slotProps={{ paper: { sx: { borderRadius: mobile ? 0 : '16px' } } }}>
    <DialogTitle id="likes-dialog-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>Liked by{Number.isFinite(data?.count) && ` · ${data.count}`}<IconButton aria-label="Close likes" onClick={onClose}><Close /></IconButton></DialogTitle>
    <DialogContent>
      {isLoading ? <Box sx={{ display: 'flex', justifyContent: 'center', py: '24px' }}><CircularProgress size={24} aria-label="Loading likes"/></Box> : isError ? <Box role="alert" sx={{ textAlign: 'center', py: '24px' }}><Typography color="error">Couldn’t load likes.</Typography><Button onClick={() => refetch()} sx={{ mt: '8px' }}>Try again</Button></Box> : data?.likes?.length ? <List disablePadding>{data.likes.map((like) => <ListItem key={like.userId} sx={{ px: '4px', py: '8px' }}><ListItemAvatar><UserAvatar username={like.username} size={36}/></ListItemAvatar><ListItemText primary={like.username}/></ListItem>)}</List> : <Typography color="text.secondary" sx={{ py: '28px', textAlign: 'center' }}>No likes yet.</Typography>}
    </DialogContent>
  </Dialog>;
}
