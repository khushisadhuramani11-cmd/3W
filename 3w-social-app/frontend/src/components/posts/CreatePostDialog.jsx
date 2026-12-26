import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, IconButton, Box, Typography, LinearProgress, useMediaQuery } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';
import ImageUploader from './ImageUploader';

export default function CreatePostDialog({ open, onClose, onNotify }) {
  const { user } = useAuth();
  const mobile = useMediaQuery('(max-width:600px)');
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [progress, setProgress] = useState(0);

  const reset = () => { setText(''); setImage(null); setPreview(''); setProgress(0); };
  const mutation = useMutation({
    mutationFn: async () => {
      const form = new FormData();
      if (text.trim()) form.append('text', text.trim());
      if (image) form.append('image', image);
      return api.post('/posts', form, { headers: { 'Content-Type': 'multipart/form-data' }, onUploadProgress: (event) => setProgress(event.total ? Math.round((event.loaded * 100) / event.total) : 0) });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['posts'] }); onNotify('Post published', 'success'); onClose(); reset(); },
    onError: (error) => onNotify(apiError(error), 'error'),
  });

  const close = () => { if (!mutation.isPending) { onClose(); reset(); } };
  const selectImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return onNotify('Only JPEG, PNG and WebP images are allowed', 'error');
    if (file.size > 5 * 1024 * 1024) return onNotify('Image size cannot exceed 5 MB', 'error');
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };
  const removeImage = () => { if (preview) URL.revokeObjectURL(preview); setImage(null); setPreview(''); };

  return <Dialog open={open} onClose={close} fullScreen={mobile} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: mobile ? 0 : 3 } }}>
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>Create post <IconButton aria-label="Close create post" onClick={close}><Close /></IconButton></DialogTitle>
    {mutation.isPending && <LinearProgress variant="determinate" value={progress}/>}<DialogContent>
      <Box display="flex" gap={1.5} mb={1.5}><UserAvatar username={user?.username} /><Box><Typography fontWeight={900}>{user?.username}</Typography><Typography variant="caption" color="text.secondary">Publishing to Social</Typography></Box></Box>
      <TextField fullWidth multiline minRows={5} maxRows={10} placeholder="What’s on your mind?" value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 2000 }} variant="standard" autoFocus/><Box display="flex" justifyContent="space-between" alignItems="center" mt={1}><Typography variant="caption" color={text.length > 1900 ? 'error' : 'text.secondary'}>{text.length}/2000</Typography><ImageUploader preview={preview} onSelect={selectImage} onRemove={removeImage} disabled={mutation.isPending}/></Box>
    </DialogContent><DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={close} disabled={mutation.isPending}>Cancel</Button><Button variant="contained" onClick={() => mutation.mutate()} disabled={mutation.isPending || (!text.trim() && !image)}>Publish</Button></DialogActions>
  </Dialog>;
}
